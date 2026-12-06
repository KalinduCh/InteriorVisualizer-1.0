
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

export type PanelColor = 'white-gold' | 'teak' | 'black-gold' | 'light-brown';

export type FeatureAreaTexture = 'black-gold' | 'white-gold' | 'white-blue-gold' | 'white-dark-gold';
export type MarbleSheet = 'marble-1' | 'marble-2' | 'marble-3' | 'marble-4' | 'marble-5' | 'marble-6';

export type FeatureArea = {
  width?: number;
  height?: number;
  designType: 'texture' | 'marble-sheet';
  texture?: FeatureAreaTexture;
  marbleSheet?: MarbleSheet;
  blur?: boolean;
  cost?: number;
};

export type TV = {
    enabled: boolean;
    size?: number;
    position?: 'center' | 'top' | 'bottom' | 'left' | 'right';
};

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
  
  panelType: '6-inch' | '1-ft';
  panelColor: PanelColor;
  panels: { color: PanelColor }[];

  panelsNeeded: number;
  clips: number;
  screws: number;
  rollPlugs: number;

  superNails?: number;

  featureArea?: FeatureArea;

  ledStripMeters: number;
  ledColor?: 'warm-white' | 'cool-white';
  
  tv?: TV;
  cupboards: Cupboard[];
  
  laborCost?: number;
  totalCost?: number;

  // Costs for each item
  panelsCost?: number;
  featureAreaCost?: number;
  clipsCost?: number;
  screwsCost?: number;
  plugsCost?: number;
  superNailsCost?: number;
  ledStripCost?: number;
  cupboardsCost?: number;
}

export type PanelCeilingColor = 'teak' | 'burma-teak' | 'kithul' | 'silverline' | 'matte-white' | 'grey-wash' | 'nadun';

export interface PanelCeilingCalculationResults {
  length: number;
  width: number;
  panelDirection: 'along_length' | 'along_width';
  sheetLength: number;
  panelColor: PanelCeilingColor;
  showVisualizer: boolean;
  
  panels: number;
  topCorners: number;
  hCorners: number;
  giL: number;
  giC: number;
  rivets: number;
  nails: number;
  gum: number;

  // Additional Items
  ledLights: number;
  superNails: number;
  rivetGuns: number;
  paperCutters: number;
  customItem1Name?: string;
  customItem1Qty: number;
  customItem1Price: number;

  panelsCost: number;
  topCornersCost: number;
  hCornersCost: number;
  giLCost: number;
  giCCost: number;
  rivetsCost: number;
  nailsCost: number;
  gumCost: number;
  
  ledLightsCost: number;
  superNailsCost: number;
  rivetGunsCost: number;
  paperCuttersCost: number;
  customItem1Cost: number;
  
  totalCost: number;

  // Unit prices for calculations during manual adjustment
  prices: {
    panel: number;
    topCorner: number;
    hCorner: number;
    giL: number;
    giC: number;
    rivet: number;
    nail: number;
    gum: number;
    ledLight: number;
    superNail: number;
    rivetGun: number;
    paperCutter: number;
    customItem1: number;
  };
}

export interface QuoteItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  cost: number;
}

export interface DealerQuote {
  dealerName: string;
  dealerContact: string;
  customerName: string;
  projectName: string;
  items: QuoteItem[];
  margin: number; // percentage
  laborCost: number;
  date: string;
}

// Business Types
export type LeadStatus = 'cold' | 'interested' | 'active-dealer';
export type LeadType = 'shop' | 'fabricator' | 'contractor' | 'bass';

export interface BusinessLead {
  id: string;
  name: string;
  type: LeadType;
  status: LeadStatus;
  contact: string;
  address: string;
  town: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
  };
  coordinates: {
    x: number;
    y: number;
  };
  distance?: number;
}
