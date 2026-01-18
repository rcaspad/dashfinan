import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from './App'

describe('App component', () => {
    it('renders Vite + React title', () => {
        render(<App />)
        expect(screen.getByText(/Vite \+ React/i)).toBeInTheDocument()
    })

    it('increments count on button click', () => {
        render(<App />)
        const button = screen.getByRole('button', { name: /count is 0/i })
        fireEvent.click(button)
        expect(screen.getByText(/count is 1/i)).toBeInTheDocument()
    })
})
