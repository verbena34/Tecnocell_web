import { create } from "zustand";
import { mockKardex, mockProducts } from "../lib/mock";
import { KardexEntry, Product } from "../types/product";

interface CategoryStructure {
  [key: string]: string[];
}

const defaultCategories: CategoryStructure = {
  "Teléfonos": ["iPhone", "Samsung", "Xiaomi", "Huawei", "LG", "Motorola", "Otros"],
  "Chips y SIM": ["Claro", "Tigo", "Movistar", "Chips Prepago", "Chips Postpago"],
  "Vidrios Templados": ["iPhone", "Samsung", "Xiaomi", "Universales", "Curvo", "Plano"],
  "Accesorios de Computadora": ["Mouse", "Teclados", "Audífonos", "Cables", "USB", "Webcam", "Parlantes"],
  "Hidrogel Antiespías": ["iPhone", "Samsung", "Xiaomi", "Universales", "Mate", "Transparente"],
  "Protección": ["Cases", "Fundas", "Cargadores", "Cables USB", "Protectores", "Soportes"],
  "Audio": ["Audífonos", "Parlantes", "Microfonos", "Auriculares", "Bluetooth"],
  "Accesorios Móviles": ["Power Banks", "Cargadores", "Cables", "Soportes", "Ring Light", "Selfie Stick"]
};

interface CatalogState {
  products: Product[];
  categoryStructure: CategoryStructure;
  customCategories: CategoryStructure;
  kardex: KardexEntry[];
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  adjustStock: (productId: string, quantity: number, note: string) => void;
  addKardexEntry: (entry: Omit<KardexEntry, "id">) => void;
  addCustomCategory: (category: string, subcategories?: string[]) => void;
  addSubcategory: (category: string, subcategory: string) => void;
  getAllCategories: () => string[];
  getSubcategories: (category: string) => string[];
}

export const useCatalog = create<CatalogState>((set, get) => ({
  products: [...mockProducts],
  categoryStructure: { ...defaultCategories },
  customCategories: {},
  kardex: [...mockKardex],

  addProduct: (product) => {
    const newProduct = { ...product, id: Date.now().toString() };
    set((state) => ({ products: [...state.products, newProduct] }));
  },

  updateProduct: (id, updates) => {
    set((state) => ({
      products: state.products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  },

  adjustStock: (productId, quantity, note) => {
    const product = get().products.find((p) => p.id === productId);
    if (!product) return;

    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId ? { ...p, stock: p.stock + quantity } : p
      ),
    }));

    get().addKardexEntry({
      productId,
      type: "adjustment",
      quantity,
      date: new Date().toISOString(),
      note,
    });
  },

  addKardexEntry: (entry) => {
    const newEntry = { ...entry, id: Date.now().toString() };
    set((state) => ({ kardex: [...state.kardex, newEntry] }));
  },

  addCustomCategory: (category, subcategories = []) => {
    set((state) => ({
      customCategories: {
        ...state.customCategories,
        [category]: subcategories
      }
    }));
  },

  addSubcategory: (category, subcategory) => {
    set((state) => {
      const currentSubs = get().getSubcategories(category);
      if (!currentSubs.includes(subcategory)) {
        const isCustom = category in state.customCategories;
        if (isCustom) {
          return {
            customCategories: {
              ...state.customCategories,
              [category]: [...currentSubs, subcategory]
            }
          };
        } else {
          return {
            categoryStructure: {
              ...state.categoryStructure,
              [category]: [...currentSubs, subcategory]
            }
          };
        }
      }
      return state;
    });
  },

  getAllCategories: () => {
    const state = get();
    return [...Object.keys(state.categoryStructure), ...Object.keys(state.customCategories)];
  },

  getSubcategories: (category) => {
    const state = get();
    return state.categoryStructure[category] || state.customCategories[category] || [];
  },
}));
