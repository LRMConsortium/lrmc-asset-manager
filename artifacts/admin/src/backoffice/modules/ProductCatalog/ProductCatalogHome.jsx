import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function ProductCatalogHome() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  // Load products
  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/products");
      setProducts(data.products || []);
    } catch (err) {
      console.error("Failed to load products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Create product
  const createProduct = async () => {
    const name = prompt("Enter product name:");
    if (!name) return;

    await apiClient("backoffice/products/create", "POST", { name });
    loadProducts();
  };

  // Update product
  const updateProduct = async (id, field, value) => {
    await apiClient(`backoffice/products/${id}/update`, "POST", { field, value });
    loadProducts();
  };

  // Publish product to marketplace
  const publishProduct = async (id) => {
    await apiClient(`backoffice/products/${id}/publish`, "POST");
    loadProducts();
  };

  const columns = [
    { key: "name", label: "Product Name" },
    { key: "category", label: "Category" },
    { key: "price", label: "Price" },
    { key: "pricingTier", label: "Tier" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredProducts.map((p) => ({
    name: p.name,
    category: p.category,
    price: `${p.price} ${p.currency}`,
    pricingTier: p.pricingTier,
    status: p.status,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(p)}
        style={{ padding: "6px 10px" }}
      >
        Manage
      </Button>
    )
  }));

  return (
    <div>
      <h1>Product Catalog</h1>
      <p>Create, edit, manage, and publish LRMC digital products.</p>

      <Button variant="primary" onClick={createProduct}>
        + Create New Product
      </Button>

      <Card>
        <Input
          label="Search Products"
          value={filter}
          onChange={setFilter}
          placeholder="Type a product name..."
        />
      </Card>

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Product Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.name}</h2>

            <p><strong>Description:</strong> {selected.description}</p>
            <p><strong>Category:</strong> {selected.category}</p>
            <p><strong>Price:</strong> {selected.price} {selected.currency}</p>
            <p><strong>Tier:</strong> {selected.pricingTier}</p>
            <p><strong>Status:</strong> {selected.status}</p>

            <Button
              variant="primary"
              onClick={() => publishProduct(selected.id)}
              style={{ marginTop: "20px" }}
            >
              Publish to Marketplace
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
