import { test } from 'node:test'
import assert from 'node:assert/strict'
import { categories, elements, tablePosition } from '../src/data/elements.ts'

test('contains every element exactly once in atomic-number order', () => {
  assert.equal(elements.length, 118)
  assert.equal(new Set(elements.map((element) => element.symbol)).size, 118)
  elements.forEach((element, index) => {
    assert.equal(element.number, index + 1)
    assert.ok(element.name)
    assert.ok(categories[element.category])
    assert.ok(Number(element.mass.replace(/[\[\]]/g, '')) > 0)
  })
})

test('all 118 neutral atoms have the correct number of electrons', () => {
  for (const element of elements) {
    assert.equal(element.shells.reduce((sum, count) => sum + count, 0), element.number, element.name)
    element.shells.forEach((count, index) => assert.ok(count <= 2 * (index + 1) ** 2, `${element.name}, shell ${index + 1}`))
    assert.ok(element.shells.length <= 7)
  }
})

test('every table position is unique and inside the grid', () => {
  const positions = elements.map((element) => {
    const { column, row } = tablePosition(element)
    assert.ok(column >= 1 && column <= 18)
    assert.ok(row >= 1 && row <= 10)
    assert.notEqual(row, 8, 'row 8 is a visual spacer')
    return `${column},${row}`
  })
  assert.equal(new Set(positions).size, 118)
  assert.deepEqual(tablePosition(elements[56]), { column: 3, row: 9 })
  assert.deepEqual(tablePosition(elements[102]), { column: 17, row: 10 })
})

test('known shell configurations and filling exceptions are represented', () => {
  const bySymbol = (symbol) => elements.find((element) => element.symbol === symbol)
  assert.deepEqual(bySymbol('H').shells, [1])
  assert.deepEqual(bySymbol('O').shells, [2, 6])
  assert.deepEqual(bySymbol('Fe').shells, [2, 8, 14, 2])
  assert.deepEqual(bySymbol('Cu').shells, [2, 8, 18, 1])
  assert.deepEqual(bySymbol('Pd').shells, [2, 8, 18, 18])
  assert.deepEqual(bySymbol('Au').shells, [2, 8, 18, 32, 18, 1])
  assert.deepEqual(bySymbol('Og').shells, [2, 8, 18, 32, 32, 18, 8])
  assert.equal(bySymbol('O').configuration, '[He] 2s² 2p⁴')
  assert.equal(bySymbol('Cu').configuration, '[Ar] 3d¹⁰ 4s¹')
  assert.equal(bySymbol('Lr').configuration, '[Rn] 5f¹⁴ 7s² 7p¹')
})

test('states and bracketed masses do not imply measured standard atomic weights', () => {
  assert.equal(elements[7].state, 'Gas')
  assert.equal(elements[34].state, 'Liquid')
  assert.equal(elements[79].state, 'Liquid')
  assert.equal(elements[117].state, 'Unknown')
  assert.equal(elements[117].mass, '[294]')
})
