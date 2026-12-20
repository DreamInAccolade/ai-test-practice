import { APIRequestContext, expect } from '@playwright/test';
import { Ajv2020, ValidateFunction } from 'ajv/dist/2020';
import addFormats from 'ajv-formats';

/**
 * Contract checks against the OpenAPI document that the API publishes at /v3/api-docs.
 * OpenAPI 3.1 schemas are JSON Schema 2020-12, so Ajv can validate real answers against them.
 */
export class Contract {
  private readonly validators = new Map<string, ValidateFunction>();

  private constructor(private readonly ajv: Ajv2020) {}

  static async load(request: APIRequestContext): Promise<Contract> {
    const response = await request.get('/v3/api-docs');
    await expect(response, 'the OpenAPI document should be published').toBeOK();
    const document = (await response.json()) as object;
    // strict: false because OpenAPI adds keywords that plain JSON Schema does not know.
    const ajv = new Ajv2020({ strict: false, allErrors: true });
    addFormats.default(ajv);
    ajv.addSchema(document, 'openapi');
    return new Contract(ajv);
  }

  /** Fails with readable messages when the body does not match the named schema. */
  expectMatches(schemaName: string, body: unknown): void {
    let validate = this.validators.get(schemaName);
    if (!validate) {
      validate = this.ajv.getSchema(`openapi#/components/schemas/${schemaName}`);
      expect(validate, `schema ${schemaName} must exist in the OpenAPI document`).toBeDefined();
      this.validators.set(schemaName, validate!);
    }
    const valid = validate!(body);
    const errors = (validate!.errors ?? []).map((e) => `${e.instancePath || '(root)'} ${e.message}`);
    expect(errors, `answer does not match the ${schemaName} contract`).toEqual([]);
    expect(valid).toBe(true);
  }
}
