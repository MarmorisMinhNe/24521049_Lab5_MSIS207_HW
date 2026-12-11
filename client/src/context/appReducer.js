// Exercise 0.1: pure reducer.
// No fetch, no DOM, no localStorage, no Date.now() in here - only state in, state out.

export const initialState = {
  theme: 'dark',
  activeTab: 'evidence', // 'evidence' | 'reels' | 'chat'
  user: null,            // { uid, name, dev? }

  // Evidence / reels (Exercise 0.2, 1.1, Homework 1)
  evidenceList: [],
  reelsStatus: 'idle',   // 'idle' | 'loading' | 'ready' | 'error'
  reelsError: null,
  filterPlayer: '',
  filterStage: '',
  currentPage: 1,
  pageSize: 6,

  // Chat (Exercise 2.1, Homework 3)
  activeRoom: 'community-appeal-hub',
  messages: [],
  drawerOpen: false,

  // WebMCP appeal drafts (Homework 2)
  appealDrafts: []
};

function byCreatedAt(a, b) {
  return new Date(a.createdAt) - new Date(b.createdAt);
}

// Merge messages by _id so a message from REST and the same one from Pusher show once
function mergeMessages(current, incoming) {
  const map = new Map(current.map(m => [m._id, m]));
  for (const m of incoming) map.set(m._id, m);
  return [...map.values()].sort(byCreatedAt);
}

export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };

    case 'SET_TAB':
      return { ...state, activeTab: action.payload };

    case 'SET_USER':
      return { ...state, user: action.payload };

    case 'LOAD_REELS_START':
      return { ...state, reelsStatus: 'loading', reelsError: null };
    case 'LOAD_REELS_SUCCESS':
      return { ...state, reelsStatus: 'ready', evidenceList: action.payload, currentPage: 1 };
    case 'LOAD_REELS_ERROR':
      return { ...state, reelsStatus: 'error', reelsError: action.payload };

    case 'UPDATE_REEL':
      return {
        ...state,
        evidenceList: state.evidenceList.map(r =>
          r._id === action.payload._id ? { ...r, ...action.payload } : r
        )
      };

    case 'SET_FILTER':
      return {
        ...state,
        filterPlayer: action.payload.player ?? state.filterPlayer,
        filterStage: action.payload.stage ?? state.filterStage,
        currentPage: 1
      };

    case 'SET_PAGE':
      return { ...state, currentPage: action.payload };

    case 'SET_ROOM':
      if (action.payload === state.activeRoom) return { ...state, drawerOpen: false };
      return { ...state, activeRoom: action.payload, messages: [], drawerOpen: false };

    case 'SET_MESSAGES':
      // Ignore late history for a room the user already left
      if (action.payload.roomId !== state.activeRoom) return state;
      return { ...state, messages: mergeMessages(state.messages, action.payload.messages) };

    case 'APPEND_MESSAGE':
      if (action.payload.roomId && action.payload.roomId !== state.activeRoom) return state;
      return { ...state, messages: mergeMessages(state.messages, [action.payload]) };

    case 'TOGGLE_DRAWER':
      return { ...state, drawerOpen: !state.drawerOpen };

    case 'STAGE_APPEAL':
      return { ...state, appealDrafts: [...state.appealDrafts, action.payload] };
    case 'REMOVE_APPEAL':
      return { ...state, appealDrafts: state.appealDrafts.filter(d => d.id !== action.payload) };

    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
