"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  AvailabilitySlot,
  BookingItem,
  BrandProfile,
  CredentialFileItem,
  LoggedWorkout,
  NotificationSettings,
  OrderItem,
  ProductItem,
  PublicRole,
  SessionUser,
  TrainerProfile,
  VerificationRequest,
  VerificationStatus,
} from "@/types";
import { authService, AdminLoginPayload, LoginPayload, RegisterPayload } from "@/services/authService";
import { setUnauthorizedHandler } from "@/services/apiClient";
import { brandService, BrandRegistrationInput } from "@/services/brandService";
import { productService, CreateProductInput } from "@/services/productService";
import { trainerService, TrainerRegistrationInput } from "@/services/trainerService";
import { traineeService } from "@/services/traineeService";
import { workoutService } from "@/services/workoutService";

const SESSION_STORAGE_KEY = "fitqora_client_preview_state_v1";

interface FitqoraStoreState {
  currentUser: SessionUser | null;
  registeredUsers: SessionUser[];
  trainers: TrainerProfile[];
  brands: BrandProfile[];
  products: ProductItem[];
  bookings: BookingItem[];
  orders: OrderItem[];
  verificationRequests: VerificationRequest[];
  loggedWorkouts: LoggedWorkout[];
  availabilitySlots: AvailabilitySlot[];
  bagProductIds: string[];
  notifications: NotificationSettings;
}

const EMPTY_STATE: FitqoraStoreState = {
  currentUser: null,
  registeredUsers: [],
  trainers: [],
  brands: [],
  products: [],
  bookings: [],
  orders: [],
  verificationRequests: [],
  loggedWorkouts: [],
  availabilitySlots: [],
  bagProductIds: [],
  notifications: {
    workoutReminders: true,
    bookingUpdates: true,
    productAnnouncements: false,
    weeklyDigest: true,
  },
};

interface SessionContextValue extends FitqoraStoreState {
  isHydrated: boolean;
  login: (payload: LoginPayload) => Promise<{ ok: boolean; error?: string; user?: SessionUser }>;
  register: (payload: RegisterPayload) => Promise<{ ok: boolean; error?: string; user?: SessionUser }>;
  loginAdmin: (payload: AdminLoginPayload) => Promise<{ ok: boolean; error?: string; user?: SessionUser }>;
  selectRole: (role: PublicRole) => Promise<{ ok: boolean; error?: string; user?: SessionUser }>;
  logout: () => Promise<void>;
  updateProfile: (
    updates: Pick<SessionUser, "firstName" | "lastName" | "email" | "phone" | "fitnessGoal">
  ) => Promise<{ ok: boolean; error?: string }>;
  updateNotifications: (next: NotificationSettings) => void;
  registerTrainerProfile: (
    input: Omit<TrainerRegistrationInput, "userId">
  ) => Promise<{ ok: boolean; error?: string }>;
  registerBrandProfile: (
    input: Omit<BrandRegistrationInput, "userId">
  ) => Promise<{ ok: boolean; error?: string }>;
  submitCredentials: (
    role: "trainer" | "brand",
    files: CredentialFileItem[]
  ) => Promise<{ ok: boolean; error?: string }>;
  addAvailabilitySlot: (slot: Omit<AvailabilitySlot, "id">) => Promise<{ ok: boolean; error?: string }>;
  toggleAvailabilitySlot: (id: string) => void;
  removeAvailabilitySlot: (id: string) => void;
  addProduct: (
    input: Omit<CreateProductInput, "brandId" | "brandName">
  ) => Promise<{ ok: boolean; error?: string; product?: ProductItem }>;
  updateProduct: (id: string, updates: Partial<ProductItem>) => void;
  deleteProduct: (id: string) => void;
  addToBag: (productId: string) => void;
  removeFromBag: (productId: string) => void;
  placeOrder: (productId: string, quantity: number) => void;
  logWorkoutSession: (input: {
    programId: string;
    sessionTitle: string;
    durationMinutes: number;
    caloriesBurned: number;
  }) => Promise<{ ok: boolean; error?: string }>;
  bookTrainerSlot: (params: {
    trainer: TrainerProfile;
    slot: AvailabilitySlot;
  }) => { ok: boolean; error?: string };
  reviewVerification: (requestId: string, status: VerificationStatus) => void;
  currentTrainerProfile: TrainerProfile | null;
  currentBrandProfile: BrandProfile | null;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FitqoraStoreState>(EMPTY_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setState((prev) => ({
        ...prev,
        currentUser: null,
      }));
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      let parsed: Partial<FitqoraStoreState> = {};
      try {
        const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (raw) {
          parsed = JSON.parse(raw) as Partial<FitqoraStoreState>;
        }
      } catch {
        parsed = {};
      }

      const meRes = await authService.getSession();
      if (!active) return;

      if (!meRes.ok || !meRes.data) {
        setState({ ...EMPTY_STATE, ...parsed, currentUser: null });
        setIsHydrated(true);
        return;
      }

      const authedUser = meRes.data;
      let nextTrainers = parsed.trainers ?? [];
      let nextBrands = parsed.brands ?? [];

      if (authedUser.role === "trainer") {
        const existingCreds =
          nextTrainers.find((t) => t.userId === authedUser.id)?.credentials ?? [];
        const profileRes = await trainerService.getMyProfile(existingCreds);
        if (!active) return;
        if (profileRes.ok && profileRes.data) {
          nextTrainers = [
            ...nextTrainers.filter((t) => t.userId !== authedUser.id),
            profileRes.data,
          ];
        }
      } else if (authedUser.role === "brand") {
        const existingCreds =
          nextBrands.find((b) => b.userId === authedUser.id)?.credentials ?? [];
        const profileRes = await brandService.getMyProfile(existingCreds);
        if (!active) return;
        if (profileRes.ok && profileRes.data) {
          nextBrands = [
            ...nextBrands.filter((b) => b.userId !== authedUser.id),
            profileRes.data,
          ];
        }
      }

      setState({
        ...EMPTY_STATE,
        ...parsed,
        currentUser: authedUser,
        trainers: nextTrainers,
        brands: nextBrands,
      });
      setIsHydrated(true);
    }

    void hydrate();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({ ...state, currentUser: null })
        );
      } catch {
        // Ignore storage quota issues
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [state, isHydrated]);

  const login = useCallback(async (payload: LoginPayload) => {
    const res = await authService.loginUser(payload);
    if (!res.ok || !res.data) return { ok: false, error: res.error };
    const newUser = res.data;

    let loadedTrainer: TrainerProfile | null = null;
    let loadedBrand: BrandProfile | null = null;

    if (newUser.role === "trainer") {
      const profileRes = await trainerService.getMyProfile();
      if (profileRes.ok && profileRes.data) {
        loadedTrainer = profileRes.data;
      }
    } else if (newUser.role === "brand") {
      const profileRes = await brandService.getMyProfile();
      if (profileRes.ok && profileRes.data) {
        loadedBrand = profileRes.data;
      }
    }

    setState((prev) => ({
      ...prev,
      currentUser: newUser,
      registeredUsers: [
        ...prev.registeredUsers.filter((u) => u.id !== newUser.id),
        newUser,
      ],
      trainers: loadedTrainer
        ? [...prev.trainers.filter((t) => t.userId !== newUser.id), loadedTrainer]
        : prev.trainers,
      brands: loadedBrand
        ? [...prev.brands.filter((b) => b.userId !== newUser.id), loadedBrand]
        : prev.brands,
    }));
    return { ok: true, user: newUser };
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await authService.registerUser(payload);
    if (!res.ok || !res.data) return { ok: false, error: res.error };
    const newUser = res.data;
    setState((prev) => ({
      ...prev,
      currentUser: newUser,
      registeredUsers: [
        ...prev.registeredUsers.filter((u) => u.id !== newUser.id),
        newUser,
      ],
    }));
    return { ok: true, user: newUser };
  }, []);

  const loginAdmin = useCallback(async (payload: AdminLoginPayload) => {
    const res = await authService.loginAdmin(payload);
    if (!res.ok || !res.data) {
      setState((prev) => ({
        ...prev,
        currentUser: null,
      }));
      return { ok: false, error: res.error };
    }
    const adminUser = res.data;
    setState((prev) => ({
      ...prev,
      currentUser: adminUser,
    }));
    return { ok: true, user: adminUser };
  }, []);

  const selectRole = useCallback(
    async (role: PublicRole) => {
      if (!state.currentUser) {
        return { ok: false, error: "Please log in or create an account first." };
      }
      const res = await authService.assignRole(role);
      if (!res.ok || !res.data) return { ok: false, error: res.error };
      const updatedUser: SessionUser = {
        ...state.currentUser,
        ...res.data,
        role: res.data.role,
      };
      setState((prev) => ({
        ...prev,
        currentUser: updatedUser,
        registeredUsers: prev.registeredUsers.map((u) =>
          u.id === updatedUser.id ? updatedUser : u
        ),
      }));
      return { ok: true, user: updatedUser };
    },
    [state.currentUser]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logoutUser();
    } finally {
      setState((prev) => ({
        ...prev,
        currentUser: null,
      }));
    }
  }, []);

  const updateProfile = useCallback(
    async (updates: Pick<SessionUser, "firstName" | "lastName" | "email" | "phone" | "fitnessGoal">) => {
      if (!state.currentUser) return { ok: false, error: "No active session." };
      const res = await traineeService.updateProfile(state.currentUser, updates);
      if (!res.ok || !res.data) return { ok: false, error: res.error };
      const updated = res.data;
      setState((prev) => ({
        ...prev,
        currentUser: updated,
        registeredUsers: prev.registeredUsers.map((u) => (u.id === updated.id ? updated : u)),
      }));
      return { ok: true };
    },
    [state.currentUser]
  );

  const updateNotifications = useCallback((next: NotificationSettings) => {
    setState((prev) => ({ ...prev, notifications: next }));
  }, []);

  const registerTrainerProfile = useCallback(
    async (input: Omit<TrainerRegistrationInput, "userId">) => {
      if (!state.currentUser) {
        return { ok: false, error: "Please log in before saving your trainer profile." };
      }
      const userId = state.currentUser.id;
      const existingCreds =
        state.trainers.find((t) => t.userId === userId)?.credentials ?? [];
      const res = await trainerService.saveProfile(input, existingCreds);
      if (!res.ok || !res.data) return { ok: false, error: res.error };
      const created = res.data;
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              phone: created.phone,
            }
          : null,
        trainers: [...prev.trainers.filter((t) => t.userId !== userId), created],
      }));
      return { ok: true };
    },
    [state.currentUser, state.trainers]
  );

  const registerBrandProfile = useCallback(
    async (input: Omit<BrandRegistrationInput, "userId">) => {
      if (!state.currentUser) {
        return { ok: false, error: "Please log in before saving your brand profile." };
      }
      const userId = state.currentUser.id;
      const existingCreds =
        state.brands.find((b) => b.userId === userId)?.credentials ?? [];
      const res = await brandService.saveProfile(input, existingCreds);
      if (!res.ok || !res.data) return { ok: false, error: res.error };
      const created = res.data;
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              phone: created.phone,
            }
          : null,
        brands: [...prev.brands.filter((b) => b.userId !== userId), created],
      }));
      return { ok: true };
    },
    [state.currentUser, state.brands]
  );

  const submitCredentials = useCallback(
    async (role: "trainer" | "brand", files: CredentialFileItem[]) => {
      const userId = state.currentUser?.id;
      if (!userId) return { ok: false, error: "Active session required." };

      if (role === "trainer") {
        const existing = state.trainers.find((t) => t.userId === userId);
        if (!existing) return { ok: false, error: "Complete trainer registration first." };
        const res = await trainerService.attachCredentials(existing, files);
        if (!res.ok || !res.data) return { ok: false, error: res.error };
        const updatedProfile = res.data;
        const req: VerificationRequest = {
          id: `ver_${Date.now()}`,
          applicantId: updatedProfile.id,
          applicantName: updatedProfile.fullName,
          email: updatedProfile.email,
          role: "trainer",
          detail: updatedProfile.specialization,
          documentsCount: files.length,
          documents: files,
          status: "pending",
          submittedAt: new Date().toISOString(),
        };
        setState((prev) => ({
          ...prev,
          currentUser: prev.currentUser
            ? { ...prev.currentUser, onboardingCompleted: true, verificationStatus: "pending" }
            : null,
          trainers: prev.trainers.map((t) => (t.id === updatedProfile.id ? updatedProfile : t)),
          verificationRequests: [
            ...prev.verificationRequests.filter((r) => r.applicantId !== updatedProfile.id),
            req,
          ],
        }));
        return { ok: true };
      }

      const existingBrand = state.brands.find((b) => b.userId === userId);
      if (!existingBrand) return { ok: false, error: "Complete brand registration first." };
      const res = await brandService.attachCredentials(existingBrand, files);
      if (!res.ok || !res.data) return { ok: false, error: res.error };
      const updatedBrand = res.data;
      const req: VerificationRequest = {
        id: `ver_${Date.now()}`,
        applicantId: updatedBrand.id,
        applicantName: updatedBrand.businessName,
        email: updatedBrand.businessEmail,
        role: "brand",
        detail: updatedBrand.category,
        documentsCount: files.length,
        documents: files,
        status: "pending",
        submittedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? { ...prev.currentUser, onboardingCompleted: true, verificationStatus: "pending" }
          : null,
        brands: prev.brands.map((b) => (b.id === updatedBrand.id ? updatedBrand : b)),
        verificationRequests: [
          ...prev.verificationRequests.filter((r) => r.applicantId !== updatedBrand.id),
          req,
        ],
      }));
      return { ok: true };
    },
    [state.currentUser, state.trainers, state.brands]
  );

  const addAvailabilitySlot = useCallback(
    async (slot: Omit<AvailabilitySlot, "id">) => {
      const res = await trainerService.addAvailabilitySlot(state.availabilitySlots, slot);
      if (!res.ok || !res.data) return { ok: false, error: res.error };
      setState((prev) => ({ ...prev, availabilitySlots: res.data! }));
      return { ok: true };
    },
    [state.availabilitySlots]
  );

  const toggleAvailabilitySlot = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      availabilitySlots: prev.availabilitySlots.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
    }));
  }, []);

  const removeAvailabilitySlot = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      availabilitySlots: prev.availabilitySlots.filter((s) => s.id !== id),
    }));
  }, []);

  const addProduct = useCallback(
    async (input: Omit<CreateProductInput, "brandId" | "brandName">) => {
      const brand = state.brands.find((b) => b.userId === state.currentUser?.id);
      const brandId = brand?.id ?? state.currentUser?.id ?? "brand_session";
      const brandName = brand?.businessName ?? state.currentUser?.fullName ?? "FITQORA Seller";
      const res = await productService.createProduct({
        ...input,
        brandId,
        brandName,
      });
      if (!res.ok || !res.data) return { ok: false, error: res.error };
      const product = res.data;
      setState((prev) => ({ ...prev, products: [product, ...prev.products] }));
      return { ok: true, product };
    },
    [state.brands, state.currentUser]
  );

  const updateProduct = useCallback((id: string, updates: Partial<ProductItem>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      bagProductIds: prev.bagProductIds.filter((pid) => pid !== id),
    }));
  }, []);

  const addToBag = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      bagProductIds: prev.bagProductIds.includes(productId)
        ? prev.bagProductIds
        : [...prev.bagProductIds, productId],
    }));
  }, []);

  const removeFromBag = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      bagProductIds: prev.bagProductIds.filter((id) => id !== productId),
    }));
  }, []);

  const placeOrder = useCallback(
    (productId: string, quantity: number) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      const order: OrderItem = {
        id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
        productId: product.id,
        productName: product.name,
        buyerName: state.currentUser?.fullName || "Session Trainee",
        quantity,
        totalInr: product.priceInr * quantity,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        orders: [order, ...prev.orders],
        bagProductIds: prev.bagProductIds.filter((id) => id !== productId),
      }));
    },
    [state.products, state.currentUser]
  );

  const logWorkoutSession = useCallback(
    async (input: {
      programId: string;
      sessionTitle: string;
      durationMinutes: number;
      caloriesBurned: number;
    }) => {
      const res = await workoutService.logWorkout(input);
      if (!res.ok || !res.data) return { ok: false, error: res.error };
      setState((prev) => ({
        ...prev,
        loggedWorkouts: [res.data!, ...prev.loggedWorkouts],
      }));
      return { ok: true };
    },
    []
  );

  const bookTrainerSlot = useCallback(
    ({ trainer, slot }: { trainer: TrainerProfile; slot: AvailabilitySlot }) => {
      const booking: BookingItem = {
        id: `bkg_${Date.now()}`,
        traineeName: state.currentUser?.fullName || "Trainee",
        trainerId: trainer.id,
        trainerName: trainer.fullName,
        sessionTitle: slot.title || trainer.specialization,
        day: slot.day,
        timeRange: `${slot.startTime} - ${slot.endTime}`,
        feeInr: trainer.hourlyRateInr,
        status: "upcoming",
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        bookings: [booking, ...prev.bookings],
      }));
      return { ok: true };
    },
    [state.currentUser]
  );

  const reviewVerification = useCallback((requestId: string, status: VerificationStatus) => {
    setState((prev) => {
      const target = prev.verificationRequests.find((r) => r.id === requestId);
      if (!target) return prev;
      return {
        ...prev,
        verificationRequests: prev.verificationRequests.map((r) =>
          r.id === requestId ? { ...r, status } : r
        ),
        trainers:
          target.role === "trainer"
            ? prev.trainers.map((t) =>
                t.id === target.applicantId ? { ...t, verificationStatus: status } : t
              )
            : prev.trainers,
        brands:
          target.role === "brand"
            ? prev.brands.map((b) =>
                b.id === target.applicantId ? { ...b, verificationStatus: status } : b
              )
            : prev.brands,
      };
    });
  }, []);

  const currentTrainerProfile = useMemo(
    () => state.trainers.find((t) => t.userId === state.currentUser?.id) ?? null,
    [state.trainers, state.currentUser]
  );

  const currentBrandProfile = useMemo(
    () => state.brands.find((b) => b.userId === state.currentUser?.id) ?? null,
    [state.brands, state.currentUser]
  );

  const value = useMemo<SessionContextValue>(
    () => ({
      ...state,
      isHydrated,
      login,
      register,
      loginAdmin,
      selectRole,
      logout,
      updateProfile,
      updateNotifications,
      registerTrainerProfile,
      registerBrandProfile,
      submitCredentials,
      addAvailabilitySlot,
      toggleAvailabilitySlot,
      removeAvailabilitySlot,
      addProduct,
      updateProduct,
      deleteProduct,
      addToBag,
      removeFromBag,
      placeOrder,
      logWorkoutSession,
      bookTrainerSlot,
      reviewVerification,
      currentTrainerProfile,
      currentBrandProfile,
    }),
    [
      state,
      isHydrated,
      login,
      register,
      loginAdmin,
      selectRole,
      logout,
      updateProfile,
      updateNotifications,
      registerTrainerProfile,
      registerBrandProfile,
      submitCredentials,
      addAvailabilitySlot,
      toggleAvailabilitySlot,
      removeAvailabilitySlot,
      addProduct,
      updateProduct,
      deleteProduct,
      addToBag,
      removeFromBag,
      placeOrder,
      logWorkoutSession,
      bookTrainerSlot,
      reviewVerification,
      currentTrainerProfile,
      currentBrandProfile,
    ]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used inside SessionProvider.");
  }
  return ctx;
}
