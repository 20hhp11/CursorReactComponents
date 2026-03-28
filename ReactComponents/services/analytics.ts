// Analytics service for tracking payment events
// This is a placeholder implementation that logs to console
// In production, this would integrate with actual analytics providers

interface AnalyticsEvent {
  event: string;
  properties?: Record<string, any>;
  timestamp?: number;
}

class Analytics {
  private isEnabled: boolean = true;
  private events: AnalyticsEvent[] = [];

  // Initialize analytics (would connect to providers in production)
  init() {
    console.log('[Analytics] Initialized');
    this.isEnabled = true;
  }

  // Track an event
  track(event: string, properties?: Record<string, any>) {
    if (!this.isEnabled) return;

    const analyticsEvent: AnalyticsEvent = {
      event,
      properties,
      timestamp: Date.now()
    };

    // Store event locally (for demo purposes)
    this.events.push(analyticsEvent);

    // Log to console (in production, send to analytics provider)
    console.log('[Analytics]', event, properties);

    // In production, you would send to providers like:
    // - Google Analytics
    // - Mixpanel
    // - Amplitude
    // - Custom analytics endpoint
    this.sendToProviders(analyticsEvent);
  }

  // Payment-specific tracking methods
  paymentEvents = {
    payClicked: (total: number) => {
      this.track('pay_clicked', {
        total,
        currency: 'SAR',
        screen: 'payment_summary'
      });
    },

    paymentStarted: (total: number) => {
      this.track('payment_started', {
        total,
        currency: 'SAR',
        method: 'pos_terminal'
      });
    },

    paymentApproved: (payload: {
      maskedCard: string;
      authCode: string;
      receiptId: string;
      amount: number;
    }) => {
      this.track('payment_approved', {
        amount: payload.amount,
        currency: 'SAR',
        masked_card: payload.maskedCard,
        auth_code: payload.authCode,
        receipt_id: payload.receiptId,
        success: true
      });
    },

    paymentFailed: (reason: string, total: number) => {
      this.track('payment_failed', {
        reason,
        total,
        currency: 'SAR',
        success: false
      });
    },

    paymentTimeout: (total: number) => {
      this.track('payment_timeout', {
        total,
        currency: 'SAR',
        reason: 'timeout',
        success: false
      });
    },

    paymentRetried: (total: number, attempt: number) => {
      this.track('payment_retried', {
        total,
        currency: 'SAR',
        attempt,
        screen: 'payment_processing'
      });
    },

    receiptPrinted: (receiptId: string) => {
      this.track('receipt_printed', {
        receipt_id: receiptId,
        action: 'print'
      });
    },

    newOrderStarted: () => {
      this.track('new_order_started', {
        source: 'payment_success',
        action: 'new_order'
      });
    }
  };

  // Send to analytics providers (placeholder)
  private sendToProviders(event: AnalyticsEvent) {
    // In production, implement actual provider integrations:
    // Example Google Analytics
    // gtag('event', event.event, event.properties);
    // Example Mixpanel
    // mixpanel.track(event.event, event.properties);
    // Example custom endpoint
    // fetch('/api/analytics', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(event)
    // });
  }

  // Get all tracked events (for debugging)
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  // Clear events (for debugging)
  clearEvents() {
    this.events = [];
    console.log('[Analytics] Events cleared');
  }

  // Enable/disable tracking
  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    console.log(`[Analytics] ${enabled ? 'Enabled' : 'Disabled'}`);
  }
}

// Export singleton instance
export const analytics = new Analytics();

// Initialize on import
analytics.init();

export default analytics;
