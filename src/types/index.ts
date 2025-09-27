
export interface CeilingCalculationResults {
  panels: number;
  crossTees: number;
  mainTees: number;
  wallAngles: number;
  binding: number;
  nails: number;
  ledBulbs?: number;
  decorativeBulbs?: number;
  rivets?: number;
  superNails?: number;
  silicone?: number;
  extra?: number;
  totalCost?: number;

  // Costs for each item
  panelsCost?: number;
  crossTeesCost?: number;
  mainTeesCost?: number;
  wallAnglesCost?: number;
  bindingCost?: number;
  nailsCost?: number;
  ledBulbsCost?: number;
  decorativeBulbsCost?: number;
  rivetsCost?: number;
  superNailsCost?: number;
  siliconeCost?: number;
  extraCost?: number;
}

export type PanelColor = 'white-gold' | 'teak' | 'black-gold' | 'light-brown' | 'custom';

export type FeatureAreaTexture = 'black-gold' | 'white-gold' | 'white-blue-gold' | 'white-dark-gold';
export type MarbleSheet = 'marble-1' | 'marble-2' | 'marble-3' | 'marble-4' | 'marble-5' | 'marble-6';

export type TV = {
    enabled: boolean;
    size?: number;
    position?: 'center' | 'top' | 'bottom' | 'left' | 'right';
};

export type CustomPatternSegment = {
  color: 'white-gold' | 'teak' | 'black-gold' | 'light-brown';
  panels: number;
};

export type WallZone = {
  id: string;
  type: 'panels' | 'marble-sheet' | 'texture';
  width: number;
  height: number;
  top: number;
  left: number;
  color?: PanelColor;
  customPattern?: CustomPatternSegment[];
  panelType?: '6-inch' | '1-ft';
  texture?: FeatureAreaTexture;
  marbleSheet?: MarbleSheet;
  cost?: number;
}

export type Cupboard = {
    id: string;
    orientation: 'vertical' | 'horizontal';
    position: 'top' | 'bottom' | 'left' | 'right' | 'manual';
    width: number;
    height: number;
    depth: number;
    top: number;
    left: number;
    color: 'white-gold' | 'teak' | 'black-gold' | 'light-brown';
    shelves: number;
    backlight: 'none' | 'inside' | 'outside';
    cost: number;
};


export interface WallDesignerCalculationResults {
  wallWidth: number;
  wallHeight: number;
  
  zones: WallZone[];
  panelsNeeded: number;
  clips: number;
  screws: number;
  rollPlugs: number;

  superNails?: number;

  ledStripMeters: number;
  ledColor?: 'warm-white' | 'cool-white';
  
  tv?: TV;
  cupboards: Cupboard[];
  
  laborCost?: number;
  totalCost?: number;

  // Costs for each item
  panelsCost?: number;
  clipsCost?: number;
  screwsCost?: number;
  plugsCost?: number;
  superNailsCost?: number;
  ledStripCost?: number;
  zonesCost?: number;
  cupboardsCost?: number;
}

export type PanelCeilingColor = 'teak' | 'burma-teak' | 'kithul' | 'silverline' | 'matte-white' | 'grey-wash' | 'nadun';

export interface PanelCeilingCalculationResults {
  length: number;
  width: number;
  panelDirection: 'along_length' | 'along_width';
  
  primaryColor: PanelCeilingColor,
  secondaryColor?: PanelCeilingColor,
  designStyle: 'flat' | 'box';
  boxWidthFt: number;
  useLed: boolean;
  ledColor: 'warm-white' | 'cool-white';

  panels: number;
  mainRunners: number;
  crossTees: number;
  wallAngles: number;
  screws: number;
  ledStripMeters: number;
  
  totalCost: number;
  panelsCost: number;
  mainRunnersCost: number;
  crossTeesCost: number;
  wallAnglesCost: number;
  screwsCost: number;
  ledStripCost: number;
}

    