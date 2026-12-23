// One import point for the shared layer:
//   import { PhysicsCanvas, ParameterSlider } from '../../../components/shared';
export { default as PhysicsCanvas, useCanvas } from './PhysicsCanvas.jsx';
export {
  PathLayer,
  DotLayer,
  ArrowLayer,
  GuideLine,
  TextLayer,
  PlatformLayer,
  AngleArc,
} from './canvasLayers.jsx';
export { default as ParameterSlider } from './ParameterSlider.jsx';
export { default as PresetButtons } from './PresetButtons.jsx';
export { default as ExplainerPanel } from './ExplainerPanel.jsx';
export { default as EquationDisplay } from './EquationDisplay.jsx';
export { default as TopicLayout } from './TopicLayout.jsx';
export { default as StatReadout } from './StatReadout.jsx';
export { default as StickyNote } from './StickyNote.jsx';
export { default as PlaybackControls } from './PlaybackControls.jsx';
