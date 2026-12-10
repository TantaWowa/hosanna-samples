
const player = {
  initialize() { },
  attachView() { },
  attachSource() { },
  on() { },
  off() { },
  setConfig() { },
  updateSettings() { },
  reset() { },
  destroy() { },
};

// Shape matches typical usage: import dashjs from 'dashjs'; dashjs.MediaPlayer.create()
export default {
  MediaPlayer: {
    create: () => player
  }
};
