import {AnimationObject} from 'lottie-react-native';

const ANIMATION_MAP: Record<string, AnimationObject> = {
  plank: require('./plank.json'),
  side_plank: require('./side_plank.json'),
  crunch: require('./crunch.json'),
  reverse_crunch: require('./reverse_crunch.json'),
  bicycle_crunch: require('./bicycle_crunch.json'),
  leg_raise: require('./leg_raise.json'),
  dead_bug: require('./dead_bug.json'),
  bird_dog: require('./bird_dog.json'),
  mountain_climber: require('./mountain_climber.json'),
  heel_touch: require('./heel_touch.json'),
  glute_bridge: require('./glute_bridge.json'),
  flutter_kicks: require('./flutter_kicks.json'),
  modified_plank: require('./modified_plank.json'),
  hollow_hold: require('./hollow_hold.json'),
  russian_twist: require('./russian_twist.json'),
  cat_cow: require('./cat_cow.json'),
  cobra_stretch: require('./cobra_stretch.json'),
  child_pose_breathing: require('./child_pose_breathing.json'),
  celebration: require('./celebration.json'),
};

export const getExerciseAnimation = (animationKey: string): AnimationObject => {
  return ANIMATION_MAP[animationKey] ?? ANIMATION_MAP.plank;
};

export const CELEBRATION_ANIMATION: AnimationObject = ANIMATION_MAP.celebration;
