import type { PanZoom } from "../coverFit";

export type PhotoInput = {
  img: CanvasImageSource & { width: number; height: number };
  panZoom: PanZoom;
};

export type PfpData = {
  photo: PhotoInput;
  builderId: string;
};

export type SoloCardData = {
  photo: PhotoInput;
  name: string;
  role: string;
  builderClass: string;
  builderId: string;
};

export type SquadMember = {
  photo: PhotoInput;
  name: string;
};

export type SquadData = {
  members: SquadMember[]; // 2-3
  squadName: string;
  builderId: string;
};

export const FONT_FAMILY = '"Victor Mono", "Courier New", monospace';
