'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Inbox,
  LogOut,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { AureliaLogo } from '@/components/ui/AureliaLogo';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type {
  ContactMessage,
  DashboardOverview,
  Reservation,
  ReservationStatus,
} from '@/types/database';
import {
  cn,
  formatDateDisplay,
  formatDateTimeDisplay,
  formatTimeDisplay,
} from '@/lib/utils';

interface AdminDashboardProps {
  admin: {
    email: string;
    full_name: string;
    role: 'admin' | 'super_admin';
  };
}

interface PendingStatusChange {
  reservation: Reservation;
  nextStatus: ReservationStatus;
}

export function AdminDashboard({ admin }: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'reservations' | 'messages'>('reservations');

  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingReservations, setLoadingReservations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [messageSearch, setMessageSearch] = useState('');

  // Modals / Drawers
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [pendingChange, setPendingChange] = useState<PendingStatusChange | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const resDialogRef = useRef<HTMLDialogElement>(null);
  const msgDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = resDialogRef.current;
    if (!dialog) return;
    if (selectedReservation && !dialog.open) dialog.showModal();
    else if (!selectedReservation && dialog.open) dialog.close();
  }, [selectedReservation]);

  useEffect(() => {
    const dialog = msgDialogRef.current;
    if (!dialog) return;
    if (selectedMessage && !dialog.open) dialog.showModal();
    else if (!selectedMessage && dialog.open) dialog.close();
  }, [selectedMessage]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const fetchOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const response = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (response.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Failed to load overview metrics.');
      setOverview(data as DashboardOverview);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard metrics.');
    } finally {
      setLoadingOverview(false);
    }
  }, [router]);

  const fetchReservations = useCallback(async () => {
    setLoadingReservations(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (dateFilter) params.set('date', dateFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      const response = await fetch(`/api/admin/reservations?${params.toString()}`, {
        cache: 'no-store',
      });
      if (response.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Failed to load reservations.');
      setReservations((data.reservations ?? []) as Reservation[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reservations.');
    } finally {
      setLoadingReservations(false);
    }
  }, [dateFilter, router, searchQuery, statusFilter]);

  const fetchMessages = useCallback(async () => {
    setLoadingMessages(true);
    try {
      const params = new URLSearchParams();
      if (messageSearch.trim()) params.set('q', messageSearch.trim());

      const response = await fetch(`/api/admin/messages?${params.toString()}`, {
        cache: 'no-store',
      });
      if (response.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Failed to load contact messages.');
      setMessages((data.messages ?? []) as ContactMessage[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load contact messages.');
    } finally {
      setLoadingMessages(false);
    }
  }, [messageSearch, router]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    const debounce = window.setTimeout(() => {
      fetchReservations();
    }, 200);
    return () => window.clearTimeout(debounce);
  }, [fetchReservations]);

  useEffect(() => {
    const debounce = window.setTimeout(() => {
      fetchMessages();
    }, 200);
    return () => window.clearTimeout(debounce);
  }, [fetchMessages]);

  const handleRefreshAll = () => {
    setError(null);
    fetchOverview();
    fetchReservations();
    fetchMessages();
  };

  const handleConfirmStatusUpdate = async () => {
    if (!pendingChange) return;
    setUpdatingStatus(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/reservations/${pendingChange.reservation.id}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: pendingChange.nextStatus }),
        },
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Failed to update reservation status.');
      }

      const updated = payload.reservation as Reservation;
      setReservations((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      if (selectedReservation?.id === updated.id) {
        setSelectedReservation(updated);
      }
      setToast(
        `Reservation for ${updated.customer_name} marked as ${updated.status.toUpperCase()}.`,
      );
      setPendingChange(null);
      fetchOverview();
      // Refetch if active status filter would hide updated item
      if (statusFilter !== 'all' && statusFilter !== updated.status) {
        fetchReservations();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update reservation.');
      setPendingChange(null);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  const kpis = [
    {
      label: 'Total Reservations',
      value: overview?.totalReservations ?? 0,
      accent: 'text-charcoal',
      icon: Calendar,
    },
    {
      label: 'Pending',
      value: overview?.pendingReservations ?? 0,
      accent: 'text-amber-800',
      icon: Clock,
    },
    {
      label: 'Confirmed',
      value: overview?.confirmedReservations ?? 0,
      accent: 'text-emerald-800',
      icon: CheckCircle2,
    },
    {
      label: 'Cancelled',
      value: overview?.cancelledReservations ?? 0,
      accent: 'text-rose-800',
      icon: XCircle,
    },
    {
      label: 'Contact Messages',
      value: overview?.totalContactMessages ?? 0,
      accent: 'text-gold-dark',
      icon: MessageSquare,
    },
  ];

  return (
    <div className="min-h-screen bg-cream">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-gold/25 bg-charcoal text-cream">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-5">
            <AureliaLogo theme="light" />
            <span className="hidden h-6 w-px bg-white/15 sm:inline-block" aria-hidden="true" />
            <span className="hidden text-[0.68rem] uppercase tracking-[0.22em] text-gold sm:inline-block">
              Operations Console
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden text-right md:block">
              <p className="text-xs font-medium text-cream">
                {admin.full_name || 'Authorized Administrator'}
              </p>
              <p className="text-[0.68rem] text-cream/60">{admin.email}</p>
            </div>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-[0.68rem] uppercase tracking-[0.16em] text-cream/80 transition-colors hover:border-gold hover:text-gold"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Live Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 border border-gold/50 px-3.5 py-2 text-[0.68rem] uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold hover:text-charcoal disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {loggingOut ? 'Signing out…' : 'Log Out'}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10">
        {/* Heading + Refresh */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Live Supabase Data</p>
            <h1 className="mt-1.5 font-serif text-4xl font-light text-charcoal sm:text-5xl">
              Dashboard Overview
            </h1>
          </div>
          <button
            type="button"
            onClick={handleRefreshAll}
            className="btn-outline-dark self-start px-5 py-2.5 text-[0.68rem] sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh Data
          </button>
        </div>

        {/* Feedback banners */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-center justify-between border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {toast}
            </span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 text-emerald-800/70 hover:text-emerald-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start justify-between gap-3 border border-rose-700/30 bg-rose-50 px-4 py-3.5 text-sm text-rose-900"
          >
            <span className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              {error}
            </span>
            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Dismiss error"
              className="p-1 text-rose-800/70 hover:text-rose-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* KPI Grid */}
        <section
          aria-label="Key metrics"
          className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5"
        >
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="border border-charcoal/12 bg-white p-5 transition-colors hover:border-gold/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-charcoal/60">
                    {item.label}
                  </span>
                  <Icon className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                </div>
                {loadingOverview ? (
                  <div className="mt-3 h-9 w-14 animate-pulse bg-cream-deep" />
                ) : (
                  <p className={cn('mt-3 font-serif text-4xl font-normal', item.accent)}>
                    {item.value}
                  </p>
                )}
              </div>
            );
          })}
        </section>

        {/* Tab Switcher */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="mt-10 flex gap-2 border-b border-charcoal/15"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'reservations'}
            onClick={() => setActiveTab('reservations')}
            className={cn(
              'border-b-2 px-5 py-3 text-[0.72rem] font-medium uppercase tracking-[0.2em] transition-colors',
              activeTab === 'reservations'
                ? 'border-gold text-charcoal'
                : 'border-transparent text-charcoal/55 hover:text-charcoal',
            )}
          >
            Reservations ({overview?.totalReservations ?? reservations.length})
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'messages'}
            onClick={() => setActiveTab('messages')}
            className={cn(
              'border-b-2 px-5 py-3 text-[0.72rem] font-medium uppercase tracking-[0.2em] transition-colors',
              activeTab === 'messages'
                ? 'border-gold text-charcoal'
                : 'border-transparent text-charcoal/55 hover:text-charcoal',
            )}
          >
            Contact Messages ({overview?.totalContactMessages ?? messages.length})
          </button>
        </div>

        {/* RESERVATIONS PANEL */}
        {activeTab === 'reservations' && (
          <section className="mt-6" role="tabpanel" aria-label="Reservations management">
            {/* Filters bar */}
            <div className="grid gap-3 border border-charcoal/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-12">
              <div className="relative lg:col-span-5">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search reservations"
                  placeholder="Search guest name, email, phone, or notes…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-editorial pl-10"
                />
              </div>

              <div className="lg:col-span-3">
                <input
                  type="date"
                  aria-label="Filter by reservation date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="input-editorial"
                />
              </div>

              <div className="lg:col-span-3">
                <select
                  aria-label="Filter by reservation status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'all' | ReservationStatus)
                  }
                  className="input-editorial"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDateFilter('');
                  setStatusFilter('all');
                }}
                className="border border-charcoal/20 px-4 py-2.5 text-[0.68rem] uppercase tracking-[0.16em] text-charcoal/70 transition-colors hover:border-charcoal hover:text-charcoal lg:col-span-1"
              >
                Clear
              </button>
            </div>

            {/* Content */}
            <div className="mt-5 border border-charcoal/12 bg-white">
              {loadingReservations ? (
                <div className="space-y-4 p-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-14 animate-pulse bg-cream-deep/70" />
                  ))}
                </div>
              ) : reservations.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
                  <Inbox className="h-10 w-10 text-gold-dark/60" aria-hidden="true" />
                  <h2 className="mt-4 font-serif text-3xl font-light text-charcoal">
                    No Reservations Found
                  </h2>
                  <p className="mt-2 max-w-sm text-sm text-charcoal/65">
                    {searchQuery || dateFilter || statusFilter !== 'all'
                      ? 'No records match your current search or filter criteria.'
                      : 'New reservation requests submitted through the website will appear here automatically.'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-charcoal/12 bg-cream-light text-[0.68rem] uppercase tracking-[0.18em] text-charcoal/65">
                        <tr>
                          <th className="px-5 py-3.5 font-medium">Guest</th>
                          <th className="px-5 py-3.5 font-medium">Date &amp; Time</th>
                          <th className="px-5 py-3.5 font-medium">Party</th>
                          <th className="px-5 py-3.5 font-medium">Contact</th>
                          <th className="px-5 py-3.5 font-medium">Status</th>
                          <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-charcoal/10">
                        {reservations.map((res) => (
                          <tr key={res.id} className="transition-colors hover:bg-cream/40">
                            <td className="px-5 py-4">
                              <p className="font-medium text-charcoal">{res.customer_name}</p>
                              <p className="mt-0.5 font-mono text-[0.68rem] text-charcoal/45">
                                #{res.id.slice(0, 8).toUpperCase()}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="text-charcoal">{formatDateDisplay(res.booking_date)}</p>
                              <p className="mt-0.5 text-xs text-charcoal/60">
                                {formatTimeDisplay(res.booking_time)}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <span className="inline-flex items-center gap-1.5 text-charcoal/85">
                                <Users className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                                {res.guests}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-xs text-charcoal/70">
                              <p>{res.email}</p>
                              <p className="mt-0.5">{res.phone}</p>
                            </td>
                            <td className="px-5 py-4">
                              <StatusBadge status={res.status} />
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedReservation(res)}
                                  className="inline-flex items-center gap-1 border border-charcoal/20 px-2.5 py-1.5 text-[0.66rem] uppercase tracking-[0.14em] text-charcoal/80 transition-colors hover:border-charcoal hover:text-charcoal"
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                  Details
                                </button>
                                {res.status !== 'confirmed' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPendingChange({
                                        reservation: res,
                                        nextStatus: 'confirmed',
                                      })
                                    }
                                    className="border border-emerald-700/40 bg-emerald-50 px-2.5 py-1.5 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-emerald-900 transition-colors hover:bg-emerald-700 hover:text-white"
                                  >
                                    Confirm
                                  </button>
                                )}
                                {res.status !== 'cancelled' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPendingChange({
                                        reservation: res,
                                        nextStatus: 'cancelled',
                                      })
                                    }
                                    className="border border-rose-700/35 bg-rose-50 px-2.5 py-1.5 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-rose-900 transition-colors hover:bg-rose-700 hover:text-white"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile / Tablet Cards */}
                  <div className="divide-y divide-charcoal/10 lg:hidden">
                    {reservations.map((res) => (
                      <article key={res.id} className="space-y-4 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-serif text-2xl text-charcoal">
                              {res.customer_name}
                            </h3>
                            <p className="text-xs text-charcoal/65">
                              {formatDateDisplay(res.booking_date)} ·{' '}
                              {formatTimeDisplay(res.booking_time)} · {res.guests} guests
                            </p>
                          </div>
                          <StatusBadge status={res.status} />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedReservation(res)}
                            className="border border-charcoal/20 px-3 py-1.5 text-[0.66rem] uppercase tracking-[0.14em]"
                          >
                            View Details
                          </button>
                          {res.status !== 'confirmed' && (
                            <button
                              type="button"
                              onClick={() =>
                                setPendingChange({ reservation: res, nextStatus: 'confirmed' })
                              }
                              className="border border-emerald-700/40 bg-emerald-50 px-3 py-1.5 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-emerald-900"
                            >
                              Confirm
                            </button>
                          )}
                          {res.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() =>
                                setPendingChange({ reservation: res, nextStatus: 'cancelled' })
                              }
                              className="border border-rose-700/35 bg-rose-50 px-3 py-1.5 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-rose-900"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* CONTACT MESSAGES PANEL */}
        {activeTab === 'messages' && (
          <section className="mt-6" role="tabpanel" aria-label="Contact messages">
            <div className="border border-charcoal/10 bg-white p-4">
              <div className="relative max-w-lg">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search contact messages"
                  placeholder="Search sender name, email, subject, or message…"
                  value={messageSearch}
                  onChange={(e) => setMessageSearch(e.target.value)}
                  className="input-editorial pl-10"
                />
              </div>
            </div>

            <div className="mt-5 border border-charcoal/12 bg-white">
              {loadingMessages ? (
                <div className="space-y-4 p-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-16 animate-pulse bg-cream-deep/70" />
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
                  <Mail className="h-10 w-10 text-gold-dark/60" aria-hidden="true" />
                  <h2 className="mt-4 font-serif text-3xl font-light text-charcoal">
                    No Contact Messages
                  </h2>
                  <p className="mt-2 max-w-sm text-sm text-charcoal/65">
                    {messageSearch
                      ? 'No messages match your search query.'
                      : 'Guest inquiries sent through the Contact page will appear here.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-charcoal/10">
                  {messages.map((msg) => (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => setSelectedMessage(msg)}
                      className="flex w-full flex-col gap-2 px-6 py-5 text-left transition-colors hover:bg-cream/45 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-2xl text-charcoal">{msg.subject}</p>
                        <p className="mt-1 text-xs text-charcoal/70">
                          <span className="font-medium text-charcoal">{msg.name}</span> ·{' '}
                          {msg.email}
                        </p>
                        <p className="mt-1.5 line-clamp-1 text-sm text-charcoal/65">
                          {msg.message}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-charcoal/50">
                        {formatDateTimeDisplay(msg.created_at)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Reservation Details Modal */}
      <dialog
        ref={resDialogRef}
        className="aurelia-dialog max-w-xl"
        aria-label="Reservation details"
        onCancel={(event) => {
          event.preventDefault();
          setSelectedReservation(null);
        }}
        onClick={(event) => {
          if (event.target === resDialogRef.current) setSelectedReservation(null);
        }}
      >
        {selectedReservation && (
          <div className="border border-gold/35 bg-white p-7 shadow-editorial sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-charcoal/10 pb-5">
              <div>
                <StatusBadge status={selectedReservation.status} />
                <h2 className="mt-3 font-serif text-3xl text-charcoal">
                  {selectedReservation.customer_name}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-charcoal/50">
                  Reference #{selectedReservation.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReservation(null)}
                aria-label="Close reservation details"
                className="p-1 text-charcoal/50 hover:text-charcoal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-5 text-sm">
              <div>
                <dt className="text-[0.65rem] uppercase tracking-[0.18em] text-charcoal/55">
                  Date
                </dt>
                <dd className="mt-1 font-medium text-charcoal">
                  {formatDateDisplay(selectedReservation.booking_date)}
                </dd>
              </div>
              <div>
                <dt className="text-[0.65rem] uppercase tracking-[0.18em] text-charcoal/55">
                  Time
                </dt>
                <dd className="mt-1 font-medium text-charcoal">
                  {formatTimeDisplay(selectedReservation.booking_time)}
                </dd>
              </div>
              <div>
                <dt className="text-[0.65rem] uppercase tracking-[0.18em] text-charcoal/55">
                  Guests
                </dt>
                <dd className="mt-1 font-medium text-charcoal">
                  {selectedReservation.guests}{' '}
                  {selectedReservation.guests === 1 ? 'Guest' : 'Guests'}
                </dd>
              </div>
              <div>
                <dt className="text-[0.65rem] uppercase tracking-[0.18em] text-charcoal/55">
                  Submitted
                </dt>
                <dd className="mt-1 text-xs text-charcoal/75">
                  {formatDateTimeDisplay(selectedReservation.created_at)}
                </dd>
              </div>
              <div className="col-span-2 flex flex-wrap gap-6 border-t border-charcoal/10 pt-4">
                <a
                  href={`mailto:${selectedReservation.email}`}
                  className="inline-flex items-center gap-2 text-xs text-charcoal/80 hover:text-gold-dark"
                >
                  <Mail className="h-3.5 w-3.5 text-gold-dark" />
                  {selectedReservation.email}
                </a>
                <a
                  href={`tel:${selectedReservation.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 text-xs text-charcoal/80 hover:text-gold-dark"
                >
                  <Phone className="h-3.5 w-3.5 text-gold-dark" />
                  {selectedReservation.phone}
                </a>
              </div>
              <div className="col-span-2 border-t border-charcoal/10 pt-4">
                <dt className="text-[0.65rem] uppercase tracking-[0.18em] text-charcoal/55">
                  Special Requests
                </dt>
                <dd className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-charcoal/80">
                  {selectedReservation.special_requests || 'No special requests provided.'}
                </dd>
              </div>
            </dl>

            {/* Status switcher */}
            <div className="mt-7 border-t border-charcoal/10 pt-5">
              <p className="mb-3 text-[0.66rem] uppercase tracking-[0.18em] text-charcoal/60">
                Update Reservation Status
              </p>
              <div className="flex flex-wrap gap-2.5">
                {(['pending', 'confirmed', 'cancelled'] as ReservationStatus[]).map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={selectedReservation.status === status}
                    onClick={() =>
                      setPendingChange({
                        reservation: selectedReservation,
                        nextStatus: status,
                      })
                    }
                    className={cn(
                      'border px-4 py-2 text-[0.68rem] font-medium uppercase tracking-[0.16em] transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                      status === 'confirmed'
                        ? 'border-emerald-700/40 bg-emerald-50 text-emerald-900 hover:bg-emerald-700 hover:text-white'
                        : status === 'cancelled'
                          ? 'border-rose-700/35 bg-rose-50 text-rose-900 hover:bg-rose-700 hover:text-white'
                          : 'border-amber-700/35 bg-amber-50 text-amber-900 hover:bg-amber-700 hover:text-white',
                    )}
                  >
                    Mark {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </dialog>

      {/* Contact Message Detail Modal */}
      <dialog
        ref={msgDialogRef}
        className="aurelia-dialog max-w-xl"
        aria-label="Contact message details"
        onCancel={(event) => {
          event.preventDefault();
          setSelectedMessage(null);
        }}
        onClick={(event) => {
          if (event.target === msgDialogRef.current) setSelectedMessage(null);
        }}
      >
        {selectedMessage && (
          <div className="border border-gold/35 bg-white p-7 shadow-editorial sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-charcoal/10 pb-5">
              <div>
                <p className="text-[0.66rem] uppercase tracking-[0.18em] text-gold-dark">
                  Contact Inquiry
                </p>
                <h2 className="mt-1.5 font-serif text-3xl text-charcoal">
                  {selectedMessage.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="Close message details"
                className="p-1 text-charcoal/50 hover:text-charcoal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-1 text-xs text-charcoal/70">
              <p>
                <strong className="text-charcoal">From:</strong> {selectedMessage.name} (
                <a
                  href={`mailto:${selectedMessage.email}`}
                  className="underline hover:text-gold-dark"
                >
                  {selectedMessage.email}
                </a>
                )
              </p>
              <p>
                <strong className="text-charcoal">Received:</strong>{' '}
                {formatDateTimeDisplay(selectedMessage.created_at)}
              </p>
            </div>

            <div className="mt-6 border-t border-charcoal/10 pt-5">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-charcoal/85">
                {selectedMessage.message}
              </p>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <a
                href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                className="btn-primary px-5 py-2.5 text-[0.68rem]"
              >
                Reply via Email
              </a>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="btn-outline-dark px-5 py-2.5 text-[0.68rem]"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Confirm Status Change Dialog */}
      <ConfirmDialog
        open={Boolean(pendingChange)}
        loading={updatingStatus}
        variant={pendingChange?.nextStatus === 'cancelled' ? 'danger' : 'default'}
        title={
          pendingChange?.nextStatus === 'confirmed'
            ? 'Confirm Reservation'
            : pendingChange?.nextStatus === 'cancelled'
              ? 'Cancel Reservation'
              : 'Set Reservation to Pending'
        }
        description={
          pendingChange
            ? `Update the reservation for ${pendingChange.reservation.customer_name} (${formatDateDisplay(pendingChange.reservation.booking_date)} at ${formatTimeDisplay(pendingChange.reservation.booking_time)}, ${pendingChange.reservation.guests} guests) to "${pendingChange.nextStatus.toUpperCase()}"?`
            : ''
        }
        confirmLabel={
          pendingChange?.nextStatus === 'confirmed'
            ? 'Confirm Booking'
            : pendingChange?.nextStatus === 'cancelled'
              ? 'Cancel Booking'
              : 'Mark Pending'
        }
        onConfirm={handleConfirmStatusUpdate}
        onClose={() => {
          if (!updatingStatus) setPendingChange(null);
        }}
      />
    </div>
  );
}
