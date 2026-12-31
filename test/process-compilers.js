import assert from 'node:assert/strict'
import {Buffer} from 'node:buffer'
import vm from 'node:vm'
import test from 'node:test'
import {unified} from 'unified'
import {simpleParser} from './util/simple.js'

test('process (compilers)', async function (t) {
  await t.test('should compile `string`', async function () {
    const processor = unified()
    const result = 'bravo'

    processor.parser = simpleParser
    processor.compiler = function () {
      return result
    }

    const file = await processor.process('')

    assert.equal(file.value, result)
    assert.equal(file.result, undefined)
  })

  await t.test('should compile `Uint8Array`', async function () {
    const processor = unified()
    const result = new Uint8Array([0xef, 0xbb, 0xbf, 0x61, 0x62, 0x63])

    processor.parser = simpleParser
    processor.compiler = function () {
      return result
    }

    const file = await processor.process('')

    assert.equal(file.value, result)
    assert.equal(file.result, undefined)
  })

  await t.test(
    'should preserve byte arrays from different realms',
    async function () {
      class CustomBytes extends Uint8Array {}

      const taggedBytes = new CustomBytes(1)
      Object.defineProperty(taggedBytes, Symbol.toStringTag, {
        value: 'CustomBytes'
      })

      const foreignBytes = /** @type {Uint8Array} */ (
        vm.runInNewContext('new Uint8Array([1, 2, 3])')
      )

      const bytes = [Buffer.from('bravo'), foreignBytes, taggedBytes]
      const files = await Promise.all(
        bytes.map(function (result) {
          const processor = unified()
          processor.parser = simpleParser
          processor.compiler = function () {
            return result
          }

          return processor.process('alpha')
        })
      )

      assert.deepEqual(
        files.map(function (file) {
          return file.value
        }),
        bytes
      )
      assert.deepEqual(
        files.map(function (file) {
          return file.result
        }),
        [undefined, undefined, undefined]
      )
    }
  )

  await t.test(
    'should keep other binary data out of file content',
    async function () {
      const results = [
        new Uint16Array([257]),
        new DataView(new ArrayBuffer(2)),
        {byteLength: 2, byteOffset: 0}
      ]
      const files = await Promise.all(
        results.map(function (result) {
          const processor = unified()
          processor.parser = simpleParser

          // @ts-expect-error: custom result, which should be registered.
          processor.compiler = function () {
            return result
          }

          return processor.process('alpha')
        })
      )

      assert.deepEqual(
        files.map(function (file) {
          return file.value
        }),
        ['alpha', 'alpha', 'alpha']
      )
      assert.deepEqual(
        files.map(function (file) {
          return file.result
        }),
        results
      )
    }
  )

  await t.test('should compile non-text', async function () {
    const processor = unified()
    const result = {
      _owner: null,
      key: 'h-1',
      props: {children: ['bravo']},
      ref: null,
      type: 'p'
    }

    processor.parser = simpleParser

    // @ts-expect-error: custom result, which should be registered!
    processor.compiler = function () {
      return result
    }

    const file = await processor.process('alpha')

    assert.equal(file.value, 'alpha')
    assert.equal(file.result, result)
  })
})
