export const state = {
  modules: [],
  missionsByModule: {},
  constants: {},
  activeModuleId: null,
  activeMissionId: null,
  progress: {}
};

export function getActiveModule() {
  return state.modules.find((module) => module.id === state.activeModuleId) || null;
}

export function getActiveMission() {
  const missions = state.missionsByModule[state.activeModuleId] || [];
  return missions.find((mission) => mission.id === state.activeMissionId) || null;
}

export function missionKey(moduleId, missionId) {
  return `${moduleId}:${missionId}`;
}

export function getMissionProgress(moduleId, missionId) {
  const key = missionKey(moduleId, missionId);
  return state.progress[key] || {
    prediction: {},
    guideStepsViewed: [],
    guideNotes: {},
    guideCompleted: false,
    comparisonViewed: false,
    functionValue: null
  };
}

export function setMissionProgress(moduleId, missionId, nextProgress) {
  const key = missionKey(moduleId, missionId);
  state.progress[key] = {
    ...getMissionProgress(moduleId, missionId),
    ...nextProgress
  };
}
