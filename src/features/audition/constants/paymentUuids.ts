/**
 * Backend payment-option UUIDs referenced from multiple call sites.
 *
 * These are the fitting-fee and rehearsal-pay options in the additional-
 * compensation list. They're seeded on the BE and referenced by id in a
 * couple of reverse-mapping helpers. If the BE reseeds them we need to
 * update this file, not every call site.
 *
 * Prefer looking up UUIDs from the loaded API options when possible; these
 * constants exist because the additional_compensation reverse-map needs a
 * known id to check for and there's no cheap way to get that id without
 * another fetch.
 */
export const FITTING_FEE_UUID = "959c5224-ea2e-4e63-ac65-46e3081c830b";
export const REHEARSAL_PAY_UUID = "561c6e35-a590-4887-9c1d-64bfe89cf17a";
