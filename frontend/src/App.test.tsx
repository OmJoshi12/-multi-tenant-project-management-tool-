import { MockedProvider } from '@apollo/client/testing'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import App from './App'
import { ToastProvider } from './components/Toast'
import { GET_PROJECTS } from './lib/graphql'

test('renders dashboard heading', () => {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <MockedProvider
        mocks={[
          {
            request: { query: GET_PROJECTS },
            result: {
              data: {
                projects: [],
              },
            },
          },
          {
            request: { query: GET_PROJECTS },
            result: {
              data: {
                projects: [],
              },
            },
          },
          {
            request: { query: GET_PROJECTS },
            result: {
              data: {
                projects: [],
              },
            },
          },
        ]}
      >
        <ToastProvider>
          <App />
        </ToastProvider>
      </MockedProvider>
    </MemoryRouter>,
  )

  expect(screen.getByText(/Build momentum/i)).toBeInTheDocument()
})
