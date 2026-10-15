"""Isolated upload integration fixture: real parsers, local embeddings and FAISS."""
import os
import sys
import tempfile
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))


def create_fixture(directory):
    os.environ.setdefault('DATABASE_URL', 'sqlite://')
    from fastapi import FastAPI
    from fastapi.middleware.cors import CORSMiddleware
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker
    from app.api.routes import documents
    from app.db.base import Base, get_db
    from app.models.session import Session, SessionPanelist
    from app.models.student import Student
    from app.models.user import User
    from app.core.security import create_admin_jwt, create_session_jwt
    from app.services import document_indexing, semantic_retrieval
    from sentence_transformers import SentenceTransformer

    root = Path(directory)
    engine = create_engine('sqlite:///' + str(root / 'test.db'), connect_args={'check_same_thread': False})
    factory = sessionmaker(bind=engine)
    Base.metadata.create_all(engine)
    with factory() as db:
        db.add_all([User(user_id='owner', name='Owner', role='session_admin'),
                    User(user_id='panelist', name='Panelist', role='panelist')])
        db.flush()
        db.add(Session(session_id='upload-session', title='Upload fixture', session_code='UPLOAD',
                       password_hash='unused', defense_date=date.today(), created_by='owner'))
        db.flush()
        db.add_all([SessionPanelist(session_id='upload-session', panelist_id='panelist',
                                    credential_hash='fixture', credential_version=1),
                    Student(student_id='student', session_id='upload-session', name='Student', defense_order=1)])
        db.commit()
    model = SentenceTransformer('all-MiniLM-L6-v2', local_files_only=True)
    app = FastAPI()
    app.add_middleware(CORSMiddleware, allow_origins=['http://127.0.0.1:4179'], allow_methods=['*'], allow_headers=['*'])
    app.include_router(documents.router)

    def database():
        with factory() as db:
            yield db

    app.dependency_overrides[get_db] = database
    # Patches are owned by the caller and restored after the fixture exits.
    from unittest.mock import patch
    patches = [patch.object(documents, 'SessionLocal', factory),
               patch.object(documents, 'UPLOAD_ROOT', root / 'uploads'),
               patch.object(document_indexing.DocumentIndexingService, '_get_embedding_model', return_value=model),
               patch.object(semantic_retrieval, '_SHARED_EMBEDDING_MODEL', model),
               patch.object(semantic_retrieval, 'FAISS_INDEX_ROOT', root / 'indexes')]
    original_init = document_indexing.DocumentIndexingService.__init__
    def initialize(service, db, **kwargs):
        original_init(service, db, **{**kwargs, 'index_root': root / 'indexes'})
    patches.append(patch.object(document_indexing.DocumentIndexingService, '__init__', initialize))
    for item in patches:
        item.start()
    return app, factory, patches, {
        'admin': create_admin_jwt('owner', 'Owner'),
        'other': create_admin_jwt('other', 'Other'),
        'panelist': create_session_jwt('upload-session', 'panelist', None, [], credential_version=1),
    }


if __name__ == '__main__':
    import uvicorn
    with tempfile.TemporaryDirectory(prefix='panelassist-upload-') as directory:
        app, factory, patches, tokens = create_fixture(directory)
        # Synthetic credentials only; this fixture must never be deployed.
        @app.get('/__fixtures__/tokens')
        def fixture_tokens():
            return tokens
        try:
            uvicorn.run(app, host='127.0.0.1', port=8770)
        finally:
            for item in reversed(patches):
                item.stop()
            factory.kw['bind'].dispose()
