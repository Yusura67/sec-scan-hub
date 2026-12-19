import { RiskLevel } from '@prisma/client';

/** Raw alert shape returned by OWASP ZAP `/JSON/core/view/alerts/` API. */
export interface ZapRawAlert {
  pluginId: string;
  alert: string;
  risk: string;
  confidence?: string;
  url: string;
  method?: string;
  param?: string;
  evidence?: string;
  description?: string;
  solution?: string;
}

/** Localized vulnerability summary tailored for Thai organizations. */
export interface LocalizedAlertText {
  titleTh: string;
  descriptionTh: string;
  solutionTh: string;
}

/** Normalized alert ready to be stored in the `findings` table. */
export interface NormalizedZapFinding {
  pluginId: string;
  risk: RiskLevel;
  confidence: string | null;
  title: string;
  titleTh: string;
  url: string;
  method: string | null;
  param: string | null;
  evidence: string | null;
  descriptionTh: string;
  solutionTh: string;
}

export interface ZapHealthResult {
  status: 'ok';
  version: string;
}
