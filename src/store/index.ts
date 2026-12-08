import {
  combineReducers,
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from "@reduxjs/toolkit";

import navigationReducer from "@/store/navigationSlice";
import studyReducer, {
  resetStudyState,
  saveQuizScore,
  toggleMastered,
  togglePref,
} from "@/store/studySlice";
import { saveStudyState } from "@/utils/storage";

const rootReducer = combineReducers({
  study: studyReducer,
  navigation: navigationReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

function createStudyPersistenceMiddleware() {
  const listenerMiddleware = createListenerMiddleware();

  listenerMiddleware.startListening({
    matcher: isAnyOf(
      togglePref,
      toggleMastered,
      saveQuizScore,
      resetStudyState,
    ),
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as RootState;
      saveStudyState(state.study);
    },
  });

  return listenerMiddleware;
}

export function createAppStore(preloadedState?: Partial<RootState>) {
  const studyPersistenceMiddleware = createStudyPersistenceMiddleware();

  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(studyPersistenceMiddleware.middleware),
  });
}

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore["dispatch"];
