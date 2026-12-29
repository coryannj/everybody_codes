const fs = require('fs')
const [eventName, year, quest] = ['the_kingdom_of_algorithmia', 2024, 2]
const filePath = `../../inputs/everybody_codes/${year}/${eventName}/quest${quest}`
const [input1, input2, input3] = [1, 2, 3].map((partNo) => fs.readFileSync(`${filePath}_${partNo}.txt`, { encoding: 'utf8', flag: 'a+' }))

const solve = (input, partNo) => {
    let [words, helmet] = input.replace('WORDS:', '').split(/[\r\n]{2}/g).map((x, i) => i === 0 ? x.split(',') : x)

    if (partNo === 1) return words.reduce((a, word) => a + (helmet.matchAll(word).reduce((p, n) => p + 1, 0)), 0)

    words = new Set(words.flatMap((w) => [w, w.split('').reverse().join('')]))
    const rows = helmet.split(/[\r\n]+/g)

    const findRunic = (text, words, wrap = false, ind, type = 'row') => {

        let tLen = text.length
        if (wrap && type === 'row') text += text

        return new Set(words.values().flatMap((word) => {
            let result = new Set()
            let regex = new RegExp(`(?=${word})`, 'g')
            let len = word.length

            for (const match of text.matchAll(regex)) {
                if (match.index >= tLen) break;
                for (i = match.index; i < match.index + len; i++) {
                    type === 'row' ? result.add(`${ind}_${i % tLen}`) : result.add(`${i % tLen}_${ind}`)
                }
            }

            return result
        }))

    }

    let rowRunic = new Set(rows.values().flatMap((r, rowInd) => findRunic(r, words, partNo === 3, rowInd)))

    if (partNo === 2) return rowRunic.size

    const cols = rows[0].split('').map((x, i) => rows.map((r) => r[i]).join(''))

    let colRunic = new Set(cols.values().flatMap((c, colInd) => findRunic(c, words, true, colInd, 'col')))

    return rowRunic.union(colRunic).size
}

console.log(solve(input1, 1))
console.log(solve(input2, 2))
console.log(solve(input3, 3))