import { create } from 'zustand';

const useSessionStore = create((set) => ({
  session_id: null,
  panelist_id: null,
  rubric_config: null,
  student_list: [],

  setSession: (data) =>
    set({
      session_id: data.session_id,
      panelist_id: data.panelist_id,
      rubric_config: data.rubric_config,
      student_list: data.student_list,
    }),

  clearSession: () =>
    set({
      session_id: null,
      panelist_id: null,
      rubric_config: null,
      student_list: [],
    }),
}));

export default useSessionStore;