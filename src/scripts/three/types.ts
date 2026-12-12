export type SceneCleanup = () => void;

/** Une scène reçoit son conteneur et renvoie une fonction qui libère tout (GPU, écouteurs…). */
export type SceneMount = (
  container: HTMLElement,
  options: { reduceMotion: boolean },
) => SceneCleanup;
