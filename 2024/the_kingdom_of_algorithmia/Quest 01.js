const fs = require('fs')
const [eventName, year, quest] = ['the_kingdom_of_algorithmia', 2024, 1]
const filePath = `../../inputs/everybody_codes/${year}/${eventName}/quest${quest}`
const [input1, input2, input3] = [1, 2, 3].map((partNo) => fs.readFileSync(`${filePath}_${partNo}.txt`, { encoding: 'utf8', flag: 'a+' }))


const solve = (input, partNo) => {
    const potions = { A: 0, B: 1, C: 3, D: 5 }
    const join = { 0: 0, 1: 0, 2: 2, 3: 6 }
    const jRegex = new RegExp(`(\\w{${partNo}})`, 'g')

    return input.match(jRegex).map((str) => str.split('').filter((y) => y !== 'x')).reduce((a, c) => {
        return c.length === 0 ? a : a + c.reduce((p, n) => p + potions[n], 0) + join[c.length]
    }, 0)
}
console.log(solve(input1, 1))
console.log(solve(input2, 2))
console.log(solve(input3, 3))