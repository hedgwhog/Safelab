// connection between the glitched strip and band
export interface Joint {
  top: number;
  bottom: number;
}

let joint: Joint | null = null;

export const setStripJoint = (range: Joint | null) => {
  joint = range;
};

export const stripJoint = () => joint;
