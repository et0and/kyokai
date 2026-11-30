// @ts-nocheck
/* @license Derived from Fluid Functionalism 200b4534. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { clsx, type ClassValue } from "clsx";
import { stylexClass } from "../../../stylex-shim";

export function cn(...inputs: Array<ClassValue>) {
  return clsx(inputs)
    .split(/\s+/u)
    .map((token) => {
      const mapped = stylexClass(token);
      return mapped === "" ? token : `${token} ${mapped}`;
    })
    .join(" ");
}
