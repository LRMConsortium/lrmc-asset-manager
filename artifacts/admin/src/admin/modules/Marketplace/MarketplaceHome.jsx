import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function MarketplaceHome() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  // Load marketplace listings
  const loadListings = async () => {
    try {
      setLoading(true);
      const data = await apiClient("marketplace/listings");
      setListings(data.listings || []);
    } catch (err) {
      console.error("Failed to load listings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  // Approve listing
  const approveListing = async (id) => {
    await apiClient(`marketplace/listings/${id}/approve`, "POST");
    loadListings();
    setSelected(null);
  };

  // Remove listing
  const removeListing = async (id) => {
    await apiClient(`marketplace/listings/${id}/remove`, "POST");
    loadListings();
    setSelected(null);
  };

  const columns = [
    { key: "title", label: "Title" },
    { key: "seller", label: "Seller" },
    { key: "category", label: "Category" },
    { key: "price", label: "Price" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredListings = listings.filter((l) =>
    l.title.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredListings.map((l) => ({
    title: l.title,
    seller: l.seller,
    category: l.category,
    price: `${l.price} ${l.currency}`,
    status: l.status,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(l)}
        style={{ padding: "6px 10px" }}
      >
        Manage
      </Button>
    )
  }));

  return (
    <div>
      <h1>Marketplace</h1>
      <p>Manage listing approvals, removals, categories, and marketplace analytics.</p>

      {/* Filters */}
      <Card>
        <Input
          label="Search Listings"
          value={filter}
          onChange={setFilter}
          placeholder="Type a listing title..."
        />
      </Card>

      {/* Listings Table */}
      {loading ? (
        <p>Loading listings...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Listing Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.title}</h2>
            <p><strong>Seller:</strong> {selected.seller}</p>
            <p><strong>Category:</strong> {selected.category}</p>
            <p><strong>Price:</strong> {selected.price} {selected.currency}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>Description:</strong> {selected.description}</p>

            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <Button variant="success" onClick={() => approveListing(selected.id)}>
                Approve
              </Button>

              <Button variant="danger" onClick={() => removeListing(selected.id)}>
                Remove
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
