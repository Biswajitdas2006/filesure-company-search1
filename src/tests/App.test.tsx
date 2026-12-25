import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

describe('FileSure Company Search UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the polished initial empty state and real dataset stats', () => {
    render(<App />);
    expect(screen.getByText('Search Indian Company Records')).toBeInTheDocument();
    expect(screen.getByText('Start searching the company directory')).toBeInTheDocument();
    expect(screen.getByText('600')).toBeInTheDocument();
    expect(screen.getByText('339')).toBeInTheDocument();
    expect(screen.getByText('90')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Export All \(600\)/i })).toBeInTheDocument();
  });

  it('searches via sample query chip and displays matching records with details toggle', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Everline Foods Pvt Ltd/i }));

    const resultsRegion = await screen.findByRole('region', {
      name: 'Search results',
    });
    expect(
      within(resultsRegion).getByText('Quillon Agro India Private Limited'),
    ).toBeInTheDocument();
    expect(
      within(resultsRegion).getByText('U91543WB1991PTC100411'),
    ).toBeInTheDocument();
    expect(within(resultsRegion).getByText('Previous Name')).toBeInTheDocument();

    const expandButton = screen.getAllByRole('button', { name: /View details/i })[0];
    await user.click(expandButton);

    expect(screen.getByText('Dataset Record Fields')).toBeInTheDocument();
    expect(screen.getByText('Structure Decoded From CIN')).toBeInTheDocument();
  });

  it('combines state and status filters and updates results immediately', async () => {
    const user = userEvent.setup();
    render(<App />);

    const stateSelect = screen.getByLabelText('State');
    const statusSelect = screen.getByLabelText('Company Status');

    await user.selectOptions(stateSelect, 'Maharashtra');
    const resultsRegion = await screen.findByRole('region', {
      name: 'Search results',
    });
    expect(within(resultsRegion).getByText('60')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Export Filtered \(60\)/i }),
    ).toBeInTheDocument();

    await user.selectOptions(statusSelect, 'Active');
    expect(within(resultsRegion).getAllByText('Maharashtra').length).toBeGreaterThan(0);
    expect(within(resultsRegion).getAllByText('Active').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /Clear filters/i }));
    expect(screen.getByText('Start searching the company directory')).toBeInTheDocument();
  });

  it('shows an informative no-results state for unmatched queries and supports reset', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByRole('searchbox');
    await user.type(input, 'nonexistentcorp999');

    expect(
      await screen.findByText('No matching companies found'),
    ).toBeInTheDocument();
    expect(screen.getByText(/nonexistentcorp999/i)).toBeInTheDocument();
    expect(screen.getByText(/21-character CIN/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Reset search/i }));
    expect(input).toHaveValue('');
    expect(screen.getByText('Start searching the company directory')).toBeInTheDocument();
  });

  it('shows invalid-input guidance for symbol-only queries', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByRole('searchbox');
    await user.type(input, '!!!@@@');

    expect(
      await screen.findByText(/Please enter letters or numbers/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Enter a valid company name or CIN'),
    ).toBeInTheDocument();
  });

  it('warns gracefully when search query exceeds max length', async () => {
    render(<App />);
    const input = screen.getByRole('searchbox');
    const longQuery = 'Bluepeak '.repeat(25);
    fireEvent.change(input, { target: { value: longQuery } });

    expect(
      await screen.findByText(/exceeds 120 characters/i),
    ).toBeInTheDocument();
  });

  it('supports keyboard shortcuts (/ to focus, Escape to clear) and browsing all records', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByRole('searchbox');
    await user.keyboard('/');
    expect(input).toHaveFocus();

    await user.type(input, 'Bluepeak');
    expect(input).toHaveValue('Bluepeak');

    await user.keyboard('{Escape}');
    expect(input).toHaveValue('');

    await user.click(screen.getByRole('button', { name: /Browse all 600 companies/i }));
    expect(await screen.findByText('1–20')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('21–40')).toBeInTheDocument();
  });

  it('triggers CSV download when Export All is clicked', async () => {
    const user = userEvent.setup();
    const createObjectUrlMock = vi.fn().mockReturnValue('blob:mock-csv');
    const revokeObjectUrlMock = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      value: createObjectUrlMock,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: revokeObjectUrlMock,
      configurable: true,
      writable: true,
    });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    render(<App />);
    await user.click(screen.getByRole('button', { name: /Export All \(600\)/i }));

    expect(createObjectUrlMock).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('All CSV downloaded')).toBeInTheDocument();
  });
});
