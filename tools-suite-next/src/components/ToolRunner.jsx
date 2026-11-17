"use client";
import { TOOL_COMPONENTS } from "./tools";

export default function ToolRunner({ id }) {
  const Tool = TOOL_COMPONENTS[id];
  return Tool ? <Tool /> : null;
}
