import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './app';

describe('App', () => {
  it('shows the dashboard inside the admin layout', () => {
    const { getAllByText } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    expect(getAllByText('Übersicht').length).toBeGreaterThan(0);
    expect(getAllByText('Azkaban').length).toBeGreaterThan(0);
  });
});
