import * as Schema from "effect/Schema";
import { Branding, FeatureFlag, FieldDefinition, IssueState, Priority } from "./models.ts";

export const TenantConfig = Schema.Struct({
  branding: Branding,
  features: Schema.Array(FeatureFlag),
  states: Schema.Array(IssueState),
  priorities: Schema.Array(Priority),
  fields: Schema.Array(FieldDefinition),
});
export type TenantConfig = Schema.Schema.Type<typeof TenantConfig>;
