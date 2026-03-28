import React, {
  createContext,
  useContext,
  useReducer,
  ReactNode,
  useEffect,
  useCallback
} from 'react';
import { ProxyEntities, ClientEntities } from 'PosApi/Entities';
import { IPosStateManager } from '../../../Managers/PosStateManager';
import { KioskStateManager } from '../../../Managers/KioskStateManager';
import { CartProductDetails } from '../../../DataModel';
import { CustomEvents } from '../../../Constants/CustomEvents';
import { IBusinessEventProcessingResult } from '../../../Flows/Interfaces';
import { EventParameters } from '../../../Flows/BusinessFlowActionEntitiesDataModel';
import { findNextActiveCartLine } from '../helpers';

export interface KioskState {
  // POS state
  isBlocked: boolean;
  isLoading: boolean;
  error: string | null;
  posCart: ProxyEntities.Cart | null;
  selectedCartLine: ProxyEntities.CartLine | null;

  // Transaction state
  isProcessingPayment: boolean;
  paymentError: string | null;

  // Products cache
  productsByCategories: Record<string, ProxyEntities.ProductSearchResult[]>;
  categoryProducts: ProxyEntities.ProductSearchResult[];

  // Categories cache
  categories: EventParameters.ProductCategory[];
}

export interface ICallBusinessFlowArgs {
  event: CustomEvents;
  params?: EventParameters.ManualEventArgs;
  setBlocked?: boolean;
  setLoading?: boolean;
}

const SET_BLOCKED = 'SET_BLOCKED';
const SET_LOADING = 'SET_LOADING';
const SET_ERROR = 'SET_ERROR';
const SET_POS_CART = 'SET_POS_CART';
const SET_PROCESSING_PAYMENT = 'SET_PROCESSING_PAYMENT';
const SET_PAYMENT_ERROR = 'SET_PAYMENT_ERROR';
const SET_PRODUCTS_BY_CATEGORIES = 'SET_PRODUCTS_BY_CATEGORIES';
const SET_CATEGORY_PRODUCTS = 'SET_CATEGORY_PRODUCTS';
const SET_CATEGORIES = 'SET_CATEGORIES';
const SET_SELECTED_CART_LINE = 'SET_SELECTED_CART_LINE';

type PosAction =
  | { type: typeof SET_BLOCKED; payload: boolean }
  | { type: typeof SET_LOADING; payload: boolean }
  | { type: typeof SET_ERROR; payload: string | null }
  | { type: typeof SET_POS_CART; payload: ProxyEntities.Cart | null }
  | {
      type: typeof SET_SELECTED_CART_LINE;
      payload: ProxyEntities.CartLine | null;
    }
  | { type: typeof SET_PROCESSING_PAYMENT; payload: boolean }
  | { type: typeof SET_PAYMENT_ERROR; payload: string | null }
  | {
      type: typeof SET_PRODUCTS_BY_CATEGORIES;
      payload: Record<string, ProxyEntities.ProductSearchResult[]>;
    }
  | {
      type: typeof SET_CATEGORY_PRODUCTS;
      payload: ProxyEntities.ProductSearchResult[];
    }
  | { type: typeof SET_CATEGORIES; payload: EventParameters.ProductCategory[] };

const PosStateManagerContext = createContext<{
  state: KioskState;
  dispatch: React.Dispatch<PosAction>;
  loadCurrentCart: () => Promise<ProxyEntities.Cart | null | undefined>;
  addLoyaltyCardToCart: (
    loyaltyCardId: string
  ) => Promise<ProxyEntities.Cart | undefined>;
  addProductToCart: (
    productId: number,
    quantity: number,
    product?: ProxyEntities.SimpleProduct
  ) => Promise<void>;
  addProductByBarcodeToCart: (
    product: ClientEntities.IProductSaleReturnDetails
  ) => Promise<ProxyEntities.Cart | null | undefined>;
  callBusinessFlow: (
    args: ICallBusinessFlowArgs
  ) => Promise<IBusinessEventProcessingResult | null | undefined>;
  getLoyaltyCardByBarcode(
    barcode: string
  ): Promise<ProxyEntities.LoyaltyCard | undefined>;
  getProductByBarcode(
    barcode: string
  ): Promise<ClientEntities.IProductSaleReturnDetails | null | undefined>;
  getProductById: (
    productId: number
  ) => Promise<ProxyEntities.SimpleProduct | null | undefined>;
  getProductImageUrl: (
    product: ProxyEntities.ProductSearchResult | ProxyEntities.SimpleProduct
  ) => Promise<string | undefined>;
  getProductMediaBlobContent: (
    product: ProxyEntities.SimpleProduct | ProxyEntities.ProductSearchResult
  ) => Promise<string | undefined>;
  getAssetUrl: (assetPath: string) => string;
  getCurrentCustomer: () => Promise<ProxyEntities.Customer | null | undefined>;
  processPreLockTerminalEvent(): Promise<void>;
  setCart: (cart: ProxyEntities.Cart) => void;
  setCategories: (categories: EventParameters.ProductCategory[]) => void;
  setCategoryProducts: (products: ProxyEntities.ProductSearchResult[]) => void;
  setProductsByCategories: (
    products: Record<string, ProxyEntities.ProductSearchResult[]>
  ) => void;
  setSelectedCartLine: (cartLine: ProxyEntities.CartLine | null) => void;
  stopSoundNotification: () => void;
  posStateManager: IPosStateManager;
} | null>(null);

function posReducer(state: KioskState, action: PosAction): KioskState {
  switch (action.type) {
    case SET_BLOCKED:
      return {
        ...state,
        isBlocked: action.payload
      };

    case SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };

    case SET_ERROR:
      return {
        ...state,
        error: action.payload
      };

    case SET_POS_CART: {
      const cart = action.payload;
      const cartLines = cart?.CartLines ?? [];
      const selectedCartLine = state.selectedCartLine;

      const activeCartLines = cartLines.filter(
        (cartLine) => cartLine?.IsVoided === false
      );

      // if cart is updated and there are no active cart lines - clear selected cart line
      if (!activeCartLines.length && selectedCartLine) {
        return {
          ...state,
          posCart: cart,
          selectedCartLine: null
        };
      }

      // if cart is updated and currently selected cart line is now void, try selecting the next cart line
      if (selectedCartLine) {
        const isSelectedCartLineVoided = cartLines.find(
          (cartLine) => cartLine.LineId === selectedCartLine.LineId
        )?.IsVoided;

        if (isSelectedCartLineVoided) {
          const nextActiveCartLine = findNextActiveCartLine(
            cartLines,
            selectedCartLine
          );

          return {
            ...state,
            posCart: cart,
            selectedCartLine: nextActiveCartLine
          };
        }
      }

      return {
        ...state,
        posCart: cart
      };
    }

    case SET_SELECTED_CART_LINE:
      return {
        ...state,
        selectedCartLine: action.payload
      };

    case SET_PROCESSING_PAYMENT:
      return {
        ...state,
        isProcessingPayment: action.payload
      };

    case SET_PAYMENT_ERROR:
      return {
        ...state,
        paymentError: action.payload,
        isProcessingPayment: false
      };

    case SET_PRODUCTS_BY_CATEGORIES:
      return {
        ...state,
        productsByCategories: action.payload
      };

    case SET_CATEGORY_PRODUCTS:
      return {
        ...state,
        categoryProducts: action.payload
      };

    case SET_CATEGORIES:
      return {
        ...state,
        categories: action.payload
      };

    default:
      return state;
  }
}

const initialState: KioskState = {
  isBlocked: false,
  isLoading: false,
  error: null,
  posCart: null,
  selectedCartLine: null,
  isProcessingPayment: false,
  paymentError: null,
  productsByCategories: {},
  categoryProducts: [],
  categories: []
};

interface PosStateManagerProviderProps {
  children: ReactNode;
  kioskStateManager: KioskStateManager;
  posStateManager: IPosStateManager;
}

export function PosStateManagerProvider({
  children,
  kioskStateManager,
  posStateManager
}: PosStateManagerProviderProps) {
  const [state, dispatch] = useReducer(posReducer, initialState);

  const loadCurrentCart = useCallback(async () => {
    dispatch({ type: SET_LOADING, payload: true });
    try {
      const posCart = await posStateManager.getCurrentCart();
      dispatch({ type: SET_POS_CART, payload: posCart });
      return posCart;
    } catch (error) {
      dispatch({
        type: SET_ERROR,
        payload: error instanceof Error ? error.message : 'Failed to load cart'
      });
    } finally {
      dispatch({ type: SET_LOADING, payload: false });
    }
  }, [posStateManager]);

  const addLoyaltyCardToCart = useCallback(
    async (loyaltyCardId: string) => {
      dispatch({ type: SET_LOADING, payload: true });

      try {
        const updatedCart =
          await posStateManager.addLoyaltyCardToCart(loyaltyCardId);

        if (updatedCart) {
          dispatch({ type: SET_POS_CART, payload: updatedCart });

          return updatedCart;
        }
      } catch (error) {
        console.error(error);
        throw error;
      } finally {
        dispatch({ type: SET_LOADING, payload: false });
      }
    },
    [posStateManager]
  );

  const addProductToCart = useCallback(
    async (
      productId: number,
      quantity: number,
      product?: ProxyEntities.SimpleProduct
    ) => {
      try {
        const productDetails = {
          productId,
          quantity,
          product
        } as CartProductDetails;
        const updatedCart =
          await posStateManager.addProductToCart(productDetails);
        if (updatedCart) {
          dispatch({ type: SET_POS_CART, payload: updatedCart });

          if (product && updatedCart.CartLines?.length) {
            const addedCartLine =
              updatedCart.CartLines[updatedCart.CartLines.length - 1];

            if (addedCartLine) {
              dispatch({
                type: SET_SELECTED_CART_LINE,
                payload: addedCartLine
              });
            }
          }
        }
      } catch (error) {
        dispatch({
          type: SET_ERROR,
          payload:
            error instanceof Error
              ? error.message
              : 'Failed to add product to cart'
        });
        throw error;
      }
    },
    [posStateManager]
  );

  const addProductByBarcodeToCart = useCallback(
    async (
      product: ClientEntities.IProductSaleReturnDetails
    ): Promise<ProxyEntities.Cart | null | undefined> => {
      dispatch({ type: SET_LOADING, payload: true });
      try {
        const prevCart = await posStateManager.getCurrentCart();
        const prevCartLinesCount = prevCart?.CartLines?.length ?? 0;

        const updatedCart =
          await posStateManager.addProductByBarcodeToCart(product);

        if (updatedCart) {
          dispatch({ type: SET_POS_CART, payload: updatedCart });
        }

        if (updatedCart?.CartLines?.length) {
          const updatedCartLinesCount = updatedCart.CartLines.length;

          if (updatedCartLinesCount > prevCartLinesCount) {
            const addedCartLine =
              updatedCart.CartLines[updatedCart.CartLines.length - 1];

            if (addedCartLine) {
              dispatch({
                type: SET_SELECTED_CART_LINE,
                payload: addedCartLine
              });
            }
          }

          if (updatedCartLinesCount === prevCartLinesCount) {
            const updatedCartLine = updatedCart.CartLines.find((cartLine) => {
              if (cartLine.Barcode && product.barcode?.BarcodeId) {
                return cartLine.Barcode === product.barcode.BarcodeId;
              }

              return (
                cartLine.ItemId === product.product?.ItemId &&
                cartLine.UnitOfMeasureSymbol ===
                  product.barcode?.ItemBarcode?.UnitId
              );
            });

            if (updatedCartLine) {
              dispatch({
                type: SET_SELECTED_CART_LINE,
                payload: updatedCartLine
              });
            }
          }
        }

        return updatedCart;
      } catch (error) {
        dispatch({
          type: SET_ERROR,
          payload:
            error instanceof Error
              ? error.message
              : 'Failed to add product to cart'
        });
        return undefined;
      } finally {
        dispatch({ type: SET_LOADING, payload: false });
      }
    },
    [posStateManager]
  );

  const callBusinessFlow = useCallback(
    async ({
      event,
      params,
      setBlocked = false,
      setLoading = false
    }: ICallBusinessFlowArgs): Promise<
      IBusinessEventProcessingResult | null | undefined
    > => {
      if (setBlocked) {
        dispatch({ type: SET_BLOCKED, payload: true });
      } else if (setLoading) {
        dispatch({ type: SET_LOADING, payload: true });
      }

      try {
        const result = await posStateManager.callBusinessFlow(event, params);

        return result;
      } catch (error) {
        dispatch({
          type: SET_ERROR,
          payload:
            error instanceof Error
              ? error.message
              : 'Failed to call business flow'
        });
      } finally {
        if (setBlocked) {
          dispatch({ type: SET_BLOCKED, payload: false });
        } else if (setLoading) {
          dispatch({ type: SET_LOADING, payload: false });
        }
      }
    },
    [posStateManager]
  );

  const getLoyaltyCardByBarcode = useCallback(
    async (barcode: string): Promise<ProxyEntities.LoyaltyCard | undefined> => {
      dispatch({ type: SET_LOADING, payload: true });
      try {
        const scannedLoyaltyCard =
          await posStateManager.getLoyaltyCardByBarcode(barcode);

        return scannedLoyaltyCard;
      } catch (error) {
        dispatch({
          type: SET_ERROR,
          payload:
            error instanceof Error
              ? error.message
              : 'Failed to get scanned loyalty card'
        });
      } finally {
        dispatch({ type: SET_LOADING, payload: false });
      }
    },
    [posStateManager]
  );

  const getProductByBarcode = useCallback(
    async (
      barcode: string
    ): Promise<ClientEntities.IProductSaleReturnDetails | null | undefined> => {
      dispatch({ type: SET_LOADING, payload: true });
      try {
        const scannedProduct =
          await posStateManager.getProductByBarcode(barcode);

        return scannedProduct;
      } catch (error) {
        dispatch({
          type: SET_ERROR,
          payload:
            error instanceof Error
              ? error.message
              : 'Failed to get scanned product'
        });
      } finally {
        dispatch({ type: SET_LOADING, payload: false });
      }
    },
    [posStateManager]
  );

  const getProductById = useCallback(
    async (
      productId: number
    ): Promise<ProxyEntities.SimpleProduct | null | undefined> => {
      dispatch({ type: SET_LOADING, payload: true });
      try {
        const product = await posStateManager.getProductById(productId);

        return product;
      } catch (error) {
        dispatch({
          type: SET_ERROR,
          payload:
            error instanceof Error ? error.message : 'Failed to get product'
        });
      } finally {
        dispatch({ type: SET_LOADING, payload: false });
      }
    },
    [posStateManager]
  );

  const getProductImageUrl = useCallback(
    async (
      product: ProxyEntities.SimpleProduct | ProxyEntities.ProductSearchResult
    ): Promise<string | undefined> => {
      const productImageUrl = await posStateManager.getProductImageUrl(product);

      return productImageUrl;
    },
    [posStateManager]
  );

  const getProductMediaBlobContent = useCallback(
    async (
      product: ProxyEntities.SimpleProduct | ProxyEntities.ProductSearchResult
    ): Promise<string | undefined> => {
      const mediaBlobContent =
        await posStateManager.getProductMediaBlobContent(product);

      return mediaBlobContent;
    },
    [posStateManager]
  );

  const getAssetUrl = useCallback(
    (assetName: string): string => posStateManager.getAssetUrl(assetName),
    [posStateManager]
  );

  const getCurrentCustomer = useCallback(async () => {
    dispatch({ type: SET_LOADING, payload: true });
    try {
      const posCart = await posStateManager.getCurrentCart();
      dispatch({ type: SET_POS_CART, payload: posCart });
      const currentCustomerId = posCart?.CustomerId;
      if (currentCustomerId?.length) {
        const customer = await posStateManager.getCustomer(currentCustomerId);
        return customer;
      }
      return null;
    } catch (error) {
      dispatch({
        type: SET_ERROR,
        payload:
          error instanceof Error ? error.message : 'Failed to load customer'
      });
    } finally {
      dispatch({ type: SET_LOADING, payload: false });
    }
  }, [posStateManager]);

  const processPreLockTerminalEvent = useCallback(async (): Promise<void> => {
    await posStateManager.processPreLockTerminalEvent();
  }, [posStateManager]);

  const setCart = (cart: ProxyEntities.Cart) => {
    dispatch({ type: SET_POS_CART, payload: cart });
  };

  const setSelectedCartLine = (cartLine: ProxyEntities.CartLine | null) => {
    dispatch({ type: SET_SELECTED_CART_LINE, payload: cartLine });
  };

  const setCategories = (categories: EventParameters.ProductCategory[]) => {
    if (!state.categories?.length) {
      dispatch({ type: SET_CATEGORIES, payload: categories });
    }
  };

  const setCategoryProducts = (
    products: ProxyEntities.ProductSearchResult[]
  ) => {
    dispatch({ type: SET_CATEGORY_PRODUCTS, payload: products });
  };

  const setProductsByCategories = (
    products: Record<string, ProxyEntities.ProductSearchResult[]>
  ) => {
    if (!Object.keys(state.productsByCategories)?.length) {
      dispatch({ type: SET_PRODUCTS_BY_CATEGORIES, payload: products });
    }
  };

  const stopSoundNotification = () => {
    posStateManager.stopSoundNotification();
  }

  // Load cart on component mount
  useEffect(() => {
    loadCurrentCart();
  }, [loadCurrentCart]);

  // Synchronize kiosk app state with kiosk manager state to get it in POS
  useEffect(() => {
    kioskStateManager.setState({ isLoading: state.isLoading });
  }, [state]);

  return (
    <PosStateManagerContext.Provider
      value={{
        state,
        dispatch,
        loadCurrentCart,
        addLoyaltyCardToCart,
        addProductToCart,
        addProductByBarcodeToCart,
        callBusinessFlow,
        getLoyaltyCardByBarcode,
        getProductByBarcode,
        getProductById,
        getProductImageUrl,
        getProductMediaBlobContent,
        getAssetUrl,
        getCurrentCustomer,
        processPreLockTerminalEvent,
        setCart,
        setCategories,
        setCategoryProducts,
        setProductsByCategories,
        setSelectedCartLine,
        stopSoundNotification,
        posStateManager
      }}
    >
      {children}
    </PosStateManagerContext.Provider>
  );
}

export function usePosStateManager() {
  const context = useContext(PosStateManagerContext);

  if (!context) {
    throw new Error(
      'usePosStateManager must be used within a PosStateManagerProvider'
    );
  }

  return context;
}
