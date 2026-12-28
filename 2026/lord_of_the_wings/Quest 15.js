const { off } = require('cluster')
const fs = require('fs')
const [eventName, year, quest] = ['lord_of_the_wings', 2026, 15]
const filePath = `../../inputs/everybody_codes/${year}/${eventName}/quest${quest}`
const [input1, input2, input3] = [1, 2, 3].map((partNo) => fs.readFileSync(`${filePath}_${partNo}.txt`, { encoding: 'utf8', flag: 'a+' }))

class State {
    constructor(sulphur = 0, time = 0, seen = new Set(), lastId = null, firstCol = 0, lastCol = 0) {
        this.sulphur = sulphur
        this.time = time
        this.seen = seen
        this.lastId = lastId
        this.firstCol = firstCol
        this.lastCol = lastCol
    }
}

class Path {
    constructor(id, c1, c2, time, section, sCount) {
        this.id = id
        this.c1 = c1
        this.c2 = c2
        this.cols = [c1, c2]
        this.time = time
        this.section = section
        this.sulphur = sCount
        this.gatherRate = sCount / time
    }

    static move(state, path, unique = false) {
        // console.log('       ')
        //console.log('move', state, path, unique)
        if (unique && state.seen.has(path.id)) return null
        if (state.lastId === path.id) {
            //console.log('statelast === pathid')
            let travelTime = path.c2 - path.c1
            //let newLastCol = state.lastCol === path.c1 ? path.c2 : path.c1

            return new State(state.sulphur + path.sulphur, state.time + travelTime + path.time, new Set(state.seen), path.id, state.firstCol, state.lastCol)
        }

        let toC1 = Math.abs(state.lastCol - path.c1)
        let toC2 = Math.abs(state.lastCol - path.c2)
        let travelTime = Math.min(toC1, toC2)
        let newLastCol = toC1 < toC2 ? path.c2 : path.c1
        let newSeen = new Set(state.seen)
        newSeen.add(path.id)
        //console.log('travelTime', travelTime, 'newlastcol', newLastCol)
        return new State(state.sulphur + path.sulphur, state.time + travelTime + path.time, newSeen, path.id, state.firstCol, newLastCol)

        // state: sulphur,time, paths seen, last path, last col
    }

    makeState(startCol = this.c1) {
        let toC1 = Math.abs(startCol - this.c1)
        let toC2 = Math.abs(startCol - this.c2)
        if (toC1 < toC2) {
            return new State(this.sulphur, this.time + toC1, new Set([this.id]), this.id, startCol, this.c2)
        } else {
            return new State(this.sulphur, this.time + toC2, new Set([this.id]), this.id, startCol, this.c1)
        }



        // return new State(this.sulphur, this.time + (Math.abs(this.c1 - startCol), new Set([this.id]), this.id, startCol, this.c2)
    }

    static stepScore(p1, p2) {
        let startState = p1.makeState()
        let nextState = Path.move(startState, p2)
        let startGather = startState.sulphur / startState.time
        let endGather = nextState.sulphur / nextState.time
        return [p1, p2, nextState, endGather - startGather, endGather]
    }

    static stateScore(state, path) {
        let nextState = Path.move(state, path)
        let startGather = state.sulphur / state.time
        let endGather = nextState.sulphur / nextState.time
        return [state, nextState, endGather - startGather, endGather]
    }


    static collectAmount(startCol, endCol, paths, target, exact = false, unique = false) {
        let result = Array(target + 1).fill().map((x) => [])
        let targetMin = Infinity
        paths.forEach((p) => {
            //console.log('p is ', p)
            //if(!exact)
            if (p.sulphur < target) {
                let thisState = p.makeState(startCol)
                result[thisState.sulphur].push(thisState)
            } else if (!exact || p.sulphur === target) {
                if (p.time < targetMin) {
                    result[target] = [p.makeState(startCol)]
                    targetMin = p.time
                    console.log('found min before loops', p)
                }
            }

        })
        //console.log('result is ', result)
        console.log('startcol,endCol', startCol, endCol)



        for (let i = 0; i < target; i++) {
            if (result[i].length) {

                result[i].sort((a, b) => a.time - b.time).slice(0, 30).forEach((s) => {

                    paths.forEach((p) => {
                        let nextState = Path.move(s, p, unique)
                        //console.log('state was', s, ' path is ', p, ' next state is ', nextState)
                        if (nextState && (!exact || nextState.sulphur <= target)) {
                            let targetInd = Math.min(target, nextState.sulphur)
                            //console.log('time before', nextState.time)

                            if (nextState.sulphur >= target) {
                                //console.log('end found', nextState)
                                nextState.time += Math.abs(endCol - nextState.lastCol)
                                nextState.lastCol = endCol
                                if (nextState.time < targetMin) {
                                    //console.log('new Min found', nextState)
                                    result[targetInd].push(nextState)
                                    targetMin = nextState.time
                                }
                            } else {
                                //console.log('time after', nextState.time)
                                if (!result[targetInd].length) {
                                    result[targetInd].push(nextState)
                                } else {
                                    let currMin = result[targetInd][0].time
                                    //console.log('currMin', currMin, nextState.time)
                                    let queueMin = result[target].length ? result[target][0].time : Infinity
                                    //if (nextState.time < currMin) {
                                    //    result[targetInd] = [nextState]
                                    //} else if (nextState.time === currMin) {

                                    if (nextState.time < targetMin && (nextState.time <= queueMin || nextState.seen.has(24)) && !result[targetInd].some((ns) => ns.seen.symmetricDifference(nextState.seen).size === 0 && ns.time < nextState.time)) {
                                        //if (nextState.seen.has(24) || nextState.seen.has(25)) {
                                        //  result[targetInd].unshift(nextState)
                                        //} else {
                                        result[targetInd].push(nextState)
                                        //}

                                    }


                                    //}


                                    // if (nextState.time <= result[nextState.sulphur][0].time) {

                                }
                            }

                        }
                    })
                })
            }
        }
        result[target].sort((a, b) => a.time - b.time)
        console.log(result[target])
        // result.slice(-10).forEach((x) => {
        //     console.log(x.length)
        //     x.sort((a, b) => a.time - b.time).slice(0, 3).forEach((ns) => console.log(ns))
        // })
        //console.log('target', target, 'rLen,', result.length, 'result is ', result[target + 1])
        return result[target][0]
    }
}





const solve = (input, partNo) => {
    let lines = input.split(/[\r\n]+/)

    let sectionCols = [...lines[1].matchAll(/([#]+)/g)].flatMap((x, i, a) => i === 0 ? [x.index + 1] : [x.index - 1, x.index + x[0].length]).reduce((a, c) => { return a.at(-1).length < 2 ? a[a.length - 1].push(c) : a.push([c]), a }, [[]])

    let endCol = sectionCols.pop()[0] - 1, midLine = lines.findIndex((r) => r.includes('S')), pId = 0, sulphurSections = []

    //lines.forEach((l, i) => console.log([i, [...l.matchAll(/([@])/g)]]))

    let sulphur = lines.flatMap((row, rowInd) => [...row.matchAll(/([@])/g)].map((y) => [rowInd, y.index, 'section', sectionCols.findIndex((sec) => sec[0] <= y.index && y.index <= sec[1]), y[0], y[0].length]))
    //console.log(sulphur)
    let paths = sectionCols.flatMap(([c1, c2], i, a) => {
        let topRow = 1, bottomRow = lines.length - 2, result = [], sLen = 0
        while (c1 < c2) {
            // console.log('               ')
            // console.log(i, pId, 'midline', midLine)
            // console.log('topRow', topRow, 'bottomRow,', bottomRow, ' (midLine - topRow) * 2', (midLine - topRow) * 2)
            // console.log('c1, c2', c1, c2, c2 - c1)
            //above midline
            let aSulphur = sulphur.filter(([r, c, _, s, v, v2]) => s === i && ((r === topRow && c1 <= c && c <= c2) || (topRow < r && r < midLine && (c === c1 || c === c2))))
            //console.log('aSulphur', aSulphur)
            if (aSulphur.length) {

                result.push(new Path(pId++, c1, c2, (midLine - topRow) * 2 + (c2 - c1), i, aSulphur.length))
                sLen += aSulphur.length
            }
            // below midline
            let bSulphur = sulphur.filter(([r, c, _, s, v, v2]) => s === i && ((r === bottomRow && c1 <= c && c <= c2) || (midLine < r && r < bottomRow && (c === c1 || c === c2))))
            //console.log('bSulphur', bSulphur)
            if (bSulphur.length) {

                result.push(new Path(pId++, c1, c2, (bottomRow - midLine) * 2 + (c2 - c1), i, bSulphur.length))
                sLen += bSulphur.length
            }
            topRow += 2
            bottomRow -= 2
            c1 += (2 + i)
            c2 -= (2 + i)
        }
        sulphurSections.push(sLen)
        return result
    })
    console.log(sectionCols)
    //console.log(paths)
    console.log(sulphurSections)
    console.log('endcolis ', endCol, lines[0].length)

    // sulphurSections.forEach((x, i) => {
    //     console.log('           ')
    //     //console.log(paths.filter((p) => p.section === i).map((p) => p.makeState()))
    //     console.log(Path.collectAmount(sectionCols[i][0], sectionCols[i][1], paths.filter((p) => p.section === i), x, true, true))
    // })
    //console.log(paths)
    //console.log(Path.collectAmount(0, endCol, paths, 2026))
    if (partNo === 1) return Path.collectAmount(0, endCol, paths, sulphurSections.reduce((a, c) => a + c, 0), true, true)
    console.log('           ')
    let max = 0
    let maxpair
    paths.sort((a, b) => b.gatherRate - a.gatherRate)
    console.log(paths.slice(0, 10))
    paths.forEach((p1, i, a) => {
        a.slice(i).forEach((p2) => {
            let score = Path.stepScore(p1, p2)
            if (score.at(-1) > max) {
                console.log('new max found', score)
                max = score.at(-1)
                maxpair = score
            }
        })
    })

    console.log(max, maxpair)
    console.log('           ')





    if (partNo === 2) return Path.collectAmount(0, endCol, paths, 2026, false, false)


    let target = 202620262026
    if (maxpair[0].id !== maxpair[1].id) {
        // Two path loop
        let [p1, p2, maxState, loss, rate] = maxpair
        let halfLen = maxState.sulphur / 2
        let halfTime = maxState.time / 2
        let rem = target % (halfLen)
        let full = Math.floor(target / halfLen)
        let backOff = target - ((full - 3) * halfLen)
        console.log('rem is ', rem, 'backOff is ', backOff, 'full is ', full)
        let remState = Path.collectAmount(0, endCol, paths.filter((p) => p.cols.every((c) => c !== p1.c1 && c !== p1.c2)), backOff, true)
        //paths.map((p) => Path.stateScore(maxState, p)).sort((a, b) => b.at(-1) - a.at(-1)).forEach((ns) => console.log(ns))

        // let halfLen = maxState.sulphur / 2
        // let rem = target % (halfLen)
        // console.log('fullloopps,rem', rem)
        // let remState = Path.collectAmount(0, endCol, paths.filter((p) => p.cols.every((c) => c <= p1.c1 || c >= p1.c2)), rem + (halfLen * 8), true)
        console.log('remstate is ', remState)

        remState.seen.values().forEach((v) => console.log(paths.find((p) => p.id === v)))
        let loopsRem = Math.floor((target - remState.sulphur) / (maxState.sulphur / 2))
        console.log('loops needed', loopsRem, loopsRem * halfLen, loopsRem * halfLen + remState.sulphur)
        //let halfLoopsTotal = Math.floor((target - remState.sulphur) / halfLen)
        // console.log('halfLoops', halfLoopsTotal)
        console.log('total time', remState.time + (loopsRem * halfTime), 'answer is ', 258515506767)


    } else {
        // Single path loop
    }


    // let halfLoop = 29
    // console.log(Math.floor(202620262026/(halfLoop*2)))
    // console.log(6986905587*29)

    console.log(paths.length)
    // for(l=1;l<)

    //console.log(Path.collectAmount(0, 61, paths, 3 + (1 * 58), true))
    //22+22+

    //console.log()

    //paths.map((p) => Path.stateScore(maxpair[2], p)).sort((a, b) => b.at(-1) - a.at(-1)).forEach((ns) => console.log(ns))
    //paths.forEach((p) => console.log(Path.stateScore(maxpair[2], p)))

    // let halfLoop = 1
    // let halfLoopLen = 29
    // let offset = 32

    // for (let l = 0; l < 30; l += 1) {
    //     let ns = Path.collectAmount(0, endCol, paths, offset + halfLoopLen + (l * halfLoopLen * 2), true)
    //     console.log(l, ns, ns.sulphur / ns.time)
    // }


    //console.log(Path.collectAmount(0, 61, paths, 29 + 32, true))
    //console.log(Path.collectAmount(0, 81, paths, 177 + 29, true))
    //console.log(Path.collectAmount(0, 81, paths, 177 + 29 + 29, true))


    // console.log(Path.collectAmount(paths.filter((p) => p.section === 0), sulphurSections[0], true, false))

    // const collect = (total, p) => {
    //     let result = Array(total + 1).fill().map((x, i) => i === 0 ? [...p] : [])
    //     for (const [i, arr] of result) {
    //         if (!arr.length) continue
    //     }


    // }


    // Array(3).fill(x).flatMap(([x1, x2], xi) => [[i, 1 + (2 * xi), x1 + (xi * (i + 2)), x2 - (xi * (i + 2))], [i, l.length - 2 - (2 * xi), x1 + (xi * (i + 2)), x2 - (xi * (i + 2))]]))

}
console.log(solve(input3, 1))
//console.log(solve(input3, 2))
//console.log(solve(input3, 3))
//console.log(2027 / 2661)

//console.log(Math.floor(2026 / 29))
//console.log(69 * 29)
//console.log(69 * 32)
// State {
//   sulphur: 351,
//   time: 477,
//   seen: Set(4) { 4, 5, 10, 24 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 81
// }

// State {
//   sulphur: 351,
//   time: 493,
//   seen: Set(5) { 2, 4, 5, 6, 10 },
//   lastId: 10,
//   firstCol: 0,
//   lastCol: 61
// }

// State {
//   sulphur: 322,
//   time: 441,
//   seen: Set(5) { 2, 4, 5, 10, 24 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 81
// }

// State {
//   sulphur: 61,
//   time: 121,
//   seen: Set(4) { 2, 8, 9, 10 },
//   lastId: 10,
//   firstCol: 0,
//   lastCol: 61
// }

// State {
//   sulphur: 32,
//   time: 97,
//   seen: Set(2) { 8, 24 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 81
// }
// State {
//   sulphur: 351,
//   time: 477,
//   seen: Set(4) { 4, 5, 10, 24 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 81
// }

// State {
//   sulphur: 235,
//   time: 337,
//   seen: Set(4) { 4, 5, 15, 24 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 81
// }


// 11 State {
//   sulphur: 351,
//   time: 477,
//   seen: Set(4) { 4, 5, 10, 24 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 81
// } 0.7358490566037735


//console.log((3493452793 * 64) + 97)



// State {
//   sulphur: 32,
//   time: 60,
//   seen: Set(3) { 28, 29, 26 },
//   lastId: 26,
//   firstCol: 81,
//   lastCol: 81
// }

// startcol,endCol 61 61
// State {
//   sulphur: 32,
//   time: 60,
//   seen: Set(3) { 28, 29, 26 },
//   lastId: 26,
//   firstCol: 61,
//   lastCol: 61
// }

// State {
//   sulphur: 32,
//   time: 64,
//   seen: Set(3) { 29, 28, 26 },
//   lastId: 26,
//   firstCol: 61,
//   lastCol: 81
// }
// State {
//   sulphur: 612,
//   time: 704,
//   seen: Set(5) { 24, 25, 27, 26, 28 },
//   lastId: 24,
//   firstCol: 61,
//   lastCol: 81
// }

// State {
//   sulphur: 496,
//   time: 617,
//   seen: Set(6) { 7, 10, 24, 25, 27, 26 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 93
// }


// State {
//   sulphur: 467,
//   time: 573,
//   seen: Set(6) { 7, 10, 24, 25, 27, 26 },
//   lastId: 25,
//   firstCol: 0,
//   lastCol: 61
// }

// State {
//   sulphur: 293,
//   time: 381,
//   seen: Set(6) { 7, 10, 24, 25, 27, 26 },
//   lastId: 25,
//   firstCol: 0,
//   lastCol: 61
// }

// State {
//   sulphur: 322,
//   time: 413,
//   seen: Set(6) { 7, 10, 24, 25, 27, 26 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 81
// }

// State {
//   sulphur: 612,
//   time: 737,
//   seen: Set(7) { 2, 10, 24, 25, 26, 27, 29 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 81
// }

// State {
//   sulphur: 206,
//   time: 285,
//   seen: Set(6) { 7, 10, 24, 25, 27, 26 },
//   lastId: 24,
//   firstCol: 0,
//   lastCol: 81
// }

// State {
//   sulphur: 119,
//   time: 197,
//   seen: Set(6) { 2, 4, 5, 7, 8, 10 },
//   lastId: 10,
//   firstCol: 0,
//   lastCol: 61
// }

// State {
//   sulphur: 61,
//   time: 121,
//   seen: Set(4) { 2, 8, 9, 10 },
//   lastId: 10,
//   firstCol: 0,
//   lastCol: 61
// }



// let t = 202620262026
// let offset = 61
// let offsetTime = 121
// let offsetEndCol = 81
// let ec = 93
// //console.log()
// let rounds = Math.floor((t - offset) / 29)
// let roundTime = 32
// console.log('rounds', rounds, ' rounds * roundsTime', rounds * roundTime, (t - offset) % 58)

// console.log((rounds * roundTime) + offsetTime)
// console.log((rounds * roundTime) + offsetTime + (ec - offsetEndCol))

//223580978853


//console.log((t - offset) % 58)
//endcolis  93 94



// State {
//   sulphur: 2022,
//   time: 5395,
//   seen: Set(1) { 1 },
//   lastId: 1,
//   firstCol: 0,
//   lastCol: 5
// }

//   Path {
//     id: 6,
//     c1: 34,
//     c2: 46,
//     cols: [ 34, 46 ],
//     time: 20,
//     section: 2,
//     sulphur: 4,
//     gatherRate: 20
//   },

// console.log(5395 + (34-5) + 20 + (52-46))

// console.log(5 + (674*22) + (673*))