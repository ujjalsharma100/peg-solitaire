import { useState, useEffect, useCallback } from 'react'
import './App.css'

// Board layout: 7x7 grid with corners invalid
// Valid positions form a cross/plus shape with 33 holes
const BOARD_SIZE = 7

const isValidPosition = (row, col) => {
  // Invalid corner positions (2x2 in each corner)
  if (row < 2 && col < 2) return false
  if (row < 2 && col > 4) return false
  if (row > 4 && col < 2) return false
  if (row > 4 && col > 4) return false
  return true
}

const createInitialBoard = () => {
  const board = []
  for (let row = 0; row < BOARD_SIZE; row++) {
    const rowArr = []
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (!isValidPosition(row, col)) {
        rowArr.push(null) // Invalid position
      } else if (row === 3 && col === 3) {
        rowArr.push(false) // Center is empty
      } else {
        rowArr.push(true) // Has a peg
      }
    }
    board.push(rowArr)
  }
  return board
}

const countPegs = (board) => {
  let count = 0
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === true) count++
    }
  }
  return count
}

const getValidMoves = (board) => {
  const moves = []
  const directions = [
    [-1, 0], [1, 0], [0, -1], [0, 1] // up, down, left, right
  ]

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === true) {
        for (const [dr, dc] of directions) {
          const midRow = row + dr
          const midCol = col + dc
          const endRow = row + 2 * dr
          const endCol = col + 2 * dc

          if (
            endRow >= 0 && endRow < BOARD_SIZE &&
            endCol >= 0 && endCol < BOARD_SIZE &&
            isValidPosition(endRow, endCol) &&
            board[midRow][midCol] === true &&
            board[endRow][endCol] === false
          ) {
            moves.push({
              from: { row, col },
              over: { row: midRow, col: midCol },
              to: { row: endRow, col: endCol }
            })
          }
        }
      }
    }
  }
  return moves
}

const getMovesForPeg = (board, row, col) => {
  const moves = []
  const directions = [
    [-1, 0], [1, 0], [0, -1], [0, 1]
  ]

  for (const [dr, dc] of directions) {
    const midRow = row + dr
    const midCol = col + dc
    const endRow = row + 2 * dr
    const endCol = col + 2 * dc

    if (
      endRow >= 0 && endRow < BOARD_SIZE &&
      endCol >= 0 && endCol < BOARD_SIZE &&
      isValidPosition(endRow, endCol) &&
      board[midRow]?.[midCol] === true &&
      board[endRow][endCol] === false
    ) {
      moves.push({ row: endRow, col: endCol, overRow: midRow, overCol: midCol })
    }
  }
  return moves
}

function App() {
  const [board, setBoard] = useState(createInitialBoard)
  const [selectedPeg, setSelectedPeg] = useState(null)
  const [validDestinations, setValidDestinations] = useState([])
  const [gameOver, setGameOver] = useState(false)
  const [pegsRemaining, setPegsRemaining] = useState(32)

  const checkGameOver = useCallback((currentBoard) => {
    const moves = getValidMoves(currentBoard)
    if (moves.length === 0) {
      setGameOver(true)
      setPegsRemaining(countPegs(currentBoard))
    }
  }, [])

  useEffect(() => {
    checkGameOver(board)
  }, [board, checkGameOver])

  const handleCellClick = (row, col) => {
    if (gameOver) return

    const cell = board[row][col]

    // Clicking on invalid position
    if (cell === null) return

    // Clicking on a peg
    if (cell === true) {
      const moves = getMovesForPeg(board, row, col)
      if (moves.length > 0) {
        setSelectedPeg({ row, col })
        setValidDestinations(moves)
      } else {
        setSelectedPeg(null)
        setValidDestinations([])
      }
      return
    }

    // Clicking on empty space - check if it's a valid destination
    if (cell === false && selectedPeg) {
      const destination = validDestinations.find(d => d.row === row && d.col === col)
      if (destination) {
        // Make the move
        const newBoard = board.map(r => [...r])
        newBoard[selectedPeg.row][selectedPeg.col] = false
        newBoard[destination.overRow][destination.overCol] = false
        newBoard[row][col] = true
        setBoard(newBoard)
        setSelectedPeg(null)
        setValidDestinations([])
      }
    }
  }

  const isSelected = (row, col) => {
    return selectedPeg && selectedPeg.row === row && selectedPeg.col === col
  }

  const isValidDestination = (row, col) => {
    return validDestinations.some(d => d.row === row && d.col === col)
  }

  const getMessage = () => {
    if (pegsRemaining === 1) {
      return "Perfect! You solved the puzzle!"
    } else if (pegsRemaining === 2) {
      return "So close! Only 2 pegs left."
    } else if (pegsRemaining <= 4) {
      return `Great job! ${pegsRemaining} pegs remaining.`
    } else {
      return `Game Over! ${pegsRemaining} pegs remaining.`
    }
  }

  return (
    <div className="game-container">
      <h1>Peg Solitaire</h1>
      <p className="instructions">
        Jump pegs over adjacent pegs to remove them. Goal: Leave only 1 peg!
      </p>

      <div className="board">
        {board.map((row, rowIndex) => (
          <div key={rowIndex} className="row">
            {row.map((cell, colIndex) => {
              if (cell === null) {
                return <div key={colIndex} className="cell invalid" />
              }

              const selected = isSelected(rowIndex, colIndex)
              const destination = isValidDestination(rowIndex, colIndex)

              return (
                <div
                  key={colIndex}
                  className={`cell hole ${cell ? 'has-peg' : 'empty'} ${selected ? 'selected' : ''} ${destination ? 'valid-move' : ''}`}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                >
                  {cell && <div className="peg" />}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <div className="info">
        <p>Pegs: {countPegs(board)} / 32</p>
        {!gameOver && selectedPeg && (
          <p className="hint">Click a highlighted space to jump</p>
        )}
      </div>

      {gameOver && (
        <div className="game-over">
          <h2>{getMessage()}</h2>
          <p>Refresh the page to play again</p>
        </div>
      )}
    </div>
  )
}

export default App
