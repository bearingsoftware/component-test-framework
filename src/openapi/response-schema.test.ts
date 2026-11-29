import { describe, it, expect } from 'vitest'
import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'
import { loadSpecDetail, responseSchemaFor } from './spec'
import { validateSchema } from './schema'
import * as entry from '../openapi'

const spec = `
openapi: 3.0.3
info: { title: Pets, version: '1' }
paths:
  /pets/{id}:
    get:
      operationId: getPet
      responses:
        '200':
          description: a pet
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Pet'
        '404':
          description: no such pet
        default:
          description: error
          content:
            application/json:
              schema:
                type: object
                required: [message]
  /pets:
    get:
      operationId: listPets
      responses:
        2XX:
          description: pets
          content:
            application/json:
              schema:
                type: array
                items: { type: integer }
    post:
      operationId: createPet
      responses:
        '204':
          description: created
components:
  schemas:
    Pet:
      type: object
      required: [id]
      properties:
        id: { type: integer }
`

const errorSchema = { type: 'object', required: ['message'] }

function loadFixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ctf-response-schema-'))
  const file = path.join(dir, 'pets.yaml')
  fs.writeFileSync(file, spec)
  return loadSpecDetail(file)
}

describe('responseSchemaFor', () => {
  const detail = loadFixture()

  it('returns the schema of the exact documented status', () => {
    const schema = responseSchemaFor(detail, 'getPet', 200)
    expect(validateSchema({ id: 1 }, schema!, detail.resolve)).toEqual([])
    expect(validateSchema({ id: 'x' }, schema!, detail.resolve)).toEqual([
      { pointer: '/id', message: 'expected integer, got string' },
    ])
  })

  it('falls back to the NXX range when the exact status is not documented', () => {
    expect(responseSchemaFor(detail, 'listPets', 201)?.value).toEqual({
      type: 'array',
      items: { type: 'integer' },
    })
  })

  it('falls back to default when nothing more specific matches', () => {
    expect(responseSchemaFor(detail, 'getPet', 500)?.value).toEqual(errorSchema)
  })

  it('returns undefined for an undocumented status', () => {
    expect(responseSchemaFor(detail, 'listPets', 404)).toBeUndefined()
  })

  it('returns undefined for a documented response with no schema', () => {
    expect(responseSchemaFor(detail, 'getPet', 404)).toBeUndefined()
    expect(responseSchemaFor(detail, 'createPet', 204)).toBeUndefined()
  })

  it('throws for an unknown operationId', () => {
    expect(() => responseSchemaFor(detail, 'nope', 200)).toThrow("unknown operationId 'nope'")
  })
})

describe('entry point', () => {
  it('exports the response-schema helpers', () => {
    expect(typeof entry.loadSpecDetail).toBe('function')
    expect(typeof entry.createRefResolver).toBe('function')
    expect(typeof entry.responseSchemaFor).toBe('function')
    expect(typeof entry.validateSchema).toBe('function')
  })
})
