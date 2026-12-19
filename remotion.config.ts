import { Config } from "@remotion/cli/config";

// Only affects the CLI (studio / render / still).
Config.setEntryPoint("src/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(90);
Config.setOverwriteOutput(true);
