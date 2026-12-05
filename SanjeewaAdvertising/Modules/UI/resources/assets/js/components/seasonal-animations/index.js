"use strict";

import { BaseSeasonalAnimation } from "./BaseSeasonalAnimation.js";
import { ChristmasSnowAnimation } from "./ChristmasSnowAnimation.js";
import { VesakLanternsAnimation } from "./VesakLanternsAnimation.js";
import { NewYearFireworksAnimation } from "./NewYearFireworksAnimation.js";
import { AvuruduFestiveAnimation } from "./AvuruduFestiveAnimation.js";
import { SeasonalAnimationEngine } from "./SeasonalAnimationEngine.js";

export const SEASONAL_ANIMATION_REGISTRY = {
    [ChristmasSnowAnimation.code]: ChristmasSnowAnimation,
    [VesakLanternsAnimation.code]: VesakLanternsAnimation,
    [NewYearFireworksAnimation.code]: NewYearFireworksAnimation,
    [AvuruduFestiveAnimation.code]: AvuruduFestiveAnimation,
};

export {
    BaseSeasonalAnimation,
    ChristmasSnowAnimation,
    VesakLanternsAnimation,
    NewYearFireworksAnimation,
    AvuruduFestiveAnimation,
    SeasonalAnimationEngine,
};
