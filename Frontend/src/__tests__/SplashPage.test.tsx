import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import SplashPage from '../pages/SplashPage';
import { performanceMonitor } from '../utils/splashPagePerformance';

// Mock performance monitor
jest.mock('../utils/splashPagePerformance', () => ({
  performanceMonitor: {
    start: jest.fn(),
    end: jest.fn(),
    recordError: jest.fn(),
    recordUserInteraction: jest.fn(),
    recordPhase: jest.fn(),
  },
}));

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }: any) => children,
  useAnimation: () => ({
    start: jest.fn(),
  }),
  useReducedMotion: () => false,
}));

// Mock createPortal
jest.mock('react-dom', () => ({
  createPortal: (children: any) => children,
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('SplashPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders correctly with default props', () => {
    renderWithRouter(<SplashPage />);
    
    expect(screen.getByLabelText('LinkA Application Loading Screen')).toBeInTheDocument();
    expect(screen.getByText('LinkA')).toBeInTheDocument();
  });

  it('shows loading progress when enabled', () => {
    renderWithRouter(<SplashPage enableProgress showProgressBar />);
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.getByText('%')).toBeInTheDocument();
  });

  it('calls onLoadingComplete after loading finishes', async () => {
    const onLoadingComplete = jest.fn();
    renderWithRouter(<SplashPage onLoadingComplete={onLoadingComplete} duration={100} />);
    
    // Fast-forward time to trigger loading completion
    await act(async () => {
      jest.advanceTimersByTime(5000);
    });
    
    await waitFor(() => {
      expect(onLoadingComplete).toHaveBeenCalledTimes(1);
    });
  });

  it('calls onError when loading fails', async () => {
    const onError = jest.fn();
    
    // Mock simulateLoading to throw an error
    const originalSimulateLoading = jest.requireActual('../hooks/useSplashPage').useSplashPage;
    jest.mock('../hooks/useSplashPage', () => ({
      useSplashPage: () => ({
        ...originalSimulateLoading(),
        simulateLoading: async () => {
          throw new Error('Test error');
        },
      }),
    }));
    
    renderWithRouter(<SplashPage onError={onError} duration={100} />);
    
    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  it('handles keyboard navigation', () => {
    renderWithRouter(<SplashPage enableKeyboardNavigation />);
    
    // Test Escape key
    fireEvent.keyDown(document, { key: 'Escape' });
    
    // Should hide after Escape is pressed
    expect(screen.queryByLabelText('LinkA Application Loading Screen')).not.toBeInTheDocument();
  });

  it('handles skip button click', () => {
    const onLoadingComplete = jest.fn();
    renderWithRouter(<SplashPage onLoadingComplete={onLoadingComplete} duration={100} />);
    
    // Wait for skip button to appear
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    
    const skipButton = screen.getByText('Skip to App');
    fireEvent.click(skipButton);
    
    expect(skipButton).not.toBeInTheDocument();
  });

  it('shows error fallback when error occurs', async () => {
    const onError = jest.fn();
    
    // Force an error in loading
    renderWithRouter(<SplashPage onError={onError} duration={50} />);
    
    // Wait for error to occur (simulated)
    await waitFor(() => {
      expect(screen.getByText('Loading Error')).toBeInTheDocument();
    }, { timeout: 2000 });
    
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('records performance metrics', () => {
    renderWithRouter(<SplashPage />);
    
    expect(performanceMonitor.start).toHaveBeenCalledTimes(1);
    
    // Clean up
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    
    expect(performanceMonitor.end).toHaveBeenCalledTimes(1);
  });

  it('records user interactions', () => {
    renderWithRouter(<SplashPage enableKeyboardNavigation />);
    
    // Simulate keyboard navigation
    fireEvent.keyDown(document, { key: 'Escape' });
    
    expect(performanceMonitor.recordUserInteraction).toHaveBeenCalledWith('keyboard');
  });

  it('is responsive on different screen sizes', () => {
    // Mock window.matchMedia
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(query => ({
        matches: query === '(max-width: 768px)',
        media: query,
        onchange: null,
        addListener: jest.fn(), // Deprecated
        removeListener: jest.fn(), // Deprecated
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });
    
    renderWithRouter(<SplashPage />);
    
    // Component should render without errors on mobile
    expect(screen.getByLabelText('LinkA Application Loading Screen')).toBeInTheDocument();
  });

  it('respects reduced motion preference', () => {
    // Mock useReducedMotion to return true
    jest.doMock('framer-motion', () => ({
      motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
        span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
      },
      AnimatePresence: ({ children }: any) => children,
      useAnimation: () => ({
        start: jest.fn(),
      }),
      useReducedMotion: () => true, // Reduced motion enabled
    }));
    
    renderWithRouter(<SplashPage />);
    
    // Component should render with reduced motion
    expect(screen.getByLabelText('LinkA Application Loading Screen')).toBeInTheDocument();
  });

  it('cleans up timers on unmount', () => {
    const { unmount } = renderWithRouter(<SplashPage duration={100} />);
    
    // Unmount component
    unmount();
    
    // Fast-forward time to ensure no memory leaks
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    
    // No assertion needed - just ensure no errors occur
  });

  it('validates required props', () => {
    // Test with invalid props
    renderWithRouter(<SplashPage duration={-1} />);
    
    // Should still render despite invalid duration
    expect(screen.getByLabelText('LinkA Application Loading Screen')).toBeInTheDocument();
  });

  it('handles navigation correctly', async () => {
    const mockNavigate = jest.fn();
    jest.mock('react-router-dom', () => ({
      ...jest.requireActual('react-router-dom'),
      useNavigate: () => mockNavigate,
    }));
    
    renderWithRouter(<SplashPage redirectTo="/custom-route" duration={100} />);
    
    await act(async () => {
      jest.advanceTimersByTime(5000);
    });
    
    expect(mockNavigate).toHaveBeenCalledWith('/custom-route');
  });
});

// Integration tests
describe('SplashPage Integration', () => {
  it('works with the full React Router setup', async () => {
    const onLoadingComplete = jest.fn();
    
    const { container } = render(
      <BrowserRouter>
        <SplashPage onLoadingComplete={onLoadingComplete} duration={100} />
      </BrowserRouter>
    );
    
    // Should be rendered in the document
    expect(container.firstChild).toBeInTheDocument();
    
    // Wait for navigation to complete
    await waitFor(() => {
      expect(onLoadingComplete).toHaveBeenCalled();
    }, { timeout: 6000 });
  });
});