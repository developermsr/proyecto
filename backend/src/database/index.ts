// Base de datos en memoria simple
const inMemoryDB: Record<string, any[]> = {};

// Crear adaptador compatible con Payload usando memoria
const createDbAdapter = () => {
  return {
    async findOne({ collection, where }: { collection: string; where: any }) {
      if (!inMemoryDB[collection]) return null;

      const items = inMemoryDB[collection];

      // Búsqueda simple por propiedades
      for (const item of items) {
        let matches = true;
        for (const [key, value] of Object.entries(where)) {
          if (item[key] !== value) {
            matches = false;
            break;
          }
        }
        if (matches) return item;
      }

      return null;
    },

    async find({ collection, where }: { collection: string; where: any }) {
      if (!inMemoryDB[collection]) {
        return {
          docs: [],
          totalDocs: 0,
          limit: 10,
          totalPages: 0,
          page: 1,
          pagingCounter: 0,
          hasPrevPage: false,
          hasNextPage: false,
          prevPage: null,
          nextPage: null,
        };
      }

      const items = inMemoryDB[collection];

      if (!where || Object.keys(where).length === 0) {
        return {
          docs: items,
          totalDocs: items.length,
          limit: 10,
          totalPages: Math.ceil(items.length / 10),
          page: 1,
          pagingCounter: 1,
          hasPrevPage: false,
          hasNextPage: items.length > 10,
          prevPage: null,
          nextPage: items.length > 10 ? 2 : null,
        };
      }

      // Búsqueda simple por propiedades
      const results = items.filter(item => {
        for (const [key, value] of Object.entries(where)) {
          if (item[key] !== value) {
            return false;
          }
        }
        return true;
      });

      return {
        docs: results,
        totalDocs: results.length,
        limit: 10,
        totalPages: Math.ceil(results.length / 10),
        page: 1,
        pagingCounter: 1,
        hasPrevPage: false,
        hasNextPage: results.length > 10,
        prevPage: null,
        nextPage: results.length > 10 ? 2 : null,
      };
    },

    async create({ collection, data }: { collection: string; data: any }) {
      if (!inMemoryDB[collection]) {
        inMemoryDB[collection] = [];
      }

      const newDoc = {
        ...data,
        id: Date.now().toString() + Math.random().toString(36),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      inMemoryDB[collection].push(newDoc);
      return newDoc;
    },

    async update({ collection, where, data }: { collection: string; where: any; data: any }) {
      if (!inMemoryDB[collection]) return 0;

      let updated = 0;
      inMemoryDB[collection] = inMemoryDB[collection].map(item => {
        let matches = true;
        for (const [key, value] of Object.entries(where)) {
          if (item[key] !== value) {
            matches = false;
            break;
          }
        }

        if (matches) {
          updated++;
          return { ...item, ...data, updatedAt: new Date().toISOString() };
        }
        return item;
      });

      return updated;
    },

    async delete({ collection, where }: { collection: string; where: any }) {
      if (!inMemoryDB[collection]) return 0;

      const originalLength = inMemoryDB[collection].length;
      inMemoryDB[collection] = inMemoryDB[collection].filter(item => {
        for (const [key, value] of Object.entries(where)) {
          if (item[key] === value) {
            return false;
          }
        }
        return true;
      });

      return originalLength - inMemoryDB[collection].length;
    },

    // Métodos para compatibilidad con Payload
    async init() {
      return Promise.resolve();
    },

    async destroy() {
      return Promise.resolve();
    }
  };
};

export default createDbAdapter;