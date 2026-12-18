import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Check, X } from 'lucide-react';
import { FOOD_IMAGES } from '../../data/seedData';
import { FoodCategory, MenuItem } from '../../types';
import { FoodImage } from '../common/FoodImage';
import { VegIndicator } from '../common/VegIndicator';

interface ManageMenuSectionProps {
  cafeId: string;
  cafeName: string;
  menuItems: MenuItem[];
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  onUpdateMenuItem: (item: MenuItem) => void;
  onDeleteMenuItem: (itemId: string) => void;
}

const IMAGE_PRESETS = [
  { label: 'Sandwich Photo', value: FOOD_IMAGES.sandwich },
  { label: 'Veg Roll Photo', value: FOOD_IMAGES.roll },
  { label: 'Paneer Wrap Photo', value: FOOD_IMAGES.paneerWrap },
  { label: 'Chicken Roll Photo', value: FOOD_IMAGES.chickenRoll },
  { label: 'Corn Cheese Melt Photo', value: FOOD_IMAGES.cornMelt },
  { label: 'Samosa / Snack Photo', value: FOOD_IMAGES.samosa },
  { label: 'Mini Meals Photo', value: FOOD_IMAGES.meals },
  { label: 'Idli Combo Photo', value: FOOD_IMAGES.idliCombo },
  { label: 'Lemon Juice Photo', value: FOOD_IMAGES.lemonJuice },
  { label: 'Cold Coffee Photo', value: FOOD_IMAGES.coldCoffee },
  { label: 'Bowl / Juice Photo', value: FOOD_IMAGES.bowlJuice },
  { label: 'Cafe Counter Photo', value: FOOD_IMAGES.hero },
];

export const ManageMenuSection: React.FC<ManageMenuSectionProps> = ({
  cafeId,
  cafeName,
  menuItems,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
}) => {
  const cafeItems = menuItems.filter((m) => m.cafeId === cafeId);

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(60);
  const [prepMinutes, setPrepMinutes] = useState(7);
  const [category, setCategory] = useState<FoodCategory>('Snacks');
  const [isVeg, setIsVeg] = useState(true);
  const [image, setImage] = useState<string>(FOOD_IMAGES.sandwich);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<MenuItem | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMenuItem({
      cafeId,
      name: name.trim(),
      description: description.trim() || 'Freshly prepared campus favourite.',
      price: Math.max(10, Number(price)),
      category,
      isVeg,
      prepMinutes: Math.max(3, Number(prepMinutes)),
      available: true,
      image,
      isHealthy: category === 'Beverages',
      fillingScore: category === 'Full meals' ? 8 : 6,
      popularityScore: 80,
    });
    setName('');
    setDescription('');
    setPrice(60);
    setPrepMinutes(7);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1C1917]">Manage Menu — {cafeName}</h2>
          <p className="text-xs text-[#57534E]">
            Availability, price, and prep time updates appear immediately in Student & Kiosk apps.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm((s) => !s)}
          className="px-4 py-2.5 text-xs font-bold bg-[#FC8019] text-white rounded-xl hover:bg-[#E86F0C] inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Close Form' : 'Add Menu Item'}
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-[#1C1917]">New Menu Item</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Item Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Masala Grilled Sandwich"
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Price (₹)</label>
              <input
                type="number"
                min={10}
                max={300}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Prep (mins)</label>
              <input
                type="number"
                min={2}
                max={30}
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short appetizing description"
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FoodCategory)}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
              >
                <option value="Snacks">Snacks</option>
                <option value="Full meals">Full meals</option>
                <option value="Beverages">Beverages</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Food Image</label>
              <select
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
              >
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.label} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1C1917] cursor-pointer">
              <input
                type="checkbox"
                checked={isVeg}
                onChange={(e) => setIsVeg(e.target.checked)}
                className="accent-[#15803D]"
              />
              Vegetarian item
            </label>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#1C1917] text-white rounded-lg hover:bg-[#FC8019]"
            >
              Save Menu Item
            </button>
          </div>
        </form>
      )}

      {/* Menu Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cafeItems.map((item) => {
          const isEditing = editingId === item.id && editDraft;

          if (isEditing && editDraft) {
            return (
              <div
                key={item.id}
                className="bg-white border border-[#FC8019] rounded-2xl p-4 space-y-3"
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={editDraft.name}
                    onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                    className="col-span-2 px-3 py-1.5 text-xs border border-[#E8E5DF] rounded-lg"
                  />
                  <input
                    type="number"
                    value={editDraft.price}
                    onChange={(e) => setEditDraft({ ...editDraft, price: Number(e.target.value) })}
                    className="px-3 py-1.5 text-xs border border-[#E8E5DF] rounded-lg"
                  />
                  <input
                    type="number"
                    value={editDraft.prepMinutes}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, prepMinutes: Number(e.target.value) })
                    }
                    className="px-3 py-1.5 text-xs border border-[#E8E5DF] rounded-lg"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      onUpdateMenuItem(editDraft);
                      setEditingId(null);
                      setEditDraft(null);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold bg-[#15803D] text-white rounded-lg inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(null);
                      setEditDraft(null);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold border border-[#E8E5DF] rounded-lg inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={item.id}
              className="bg-white border border-[#E8E5DF] rounded-2xl p-4 flex items-center gap-4"
            >
              <FoodImage
                src={item.image}
                alt={item.name}
                className="w-20 h-20 rounded-xl shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <VegIndicator isVeg={item.isVeg} />
                  <h3 className="text-sm font-bold text-[#1C1917] truncate">{item.name}</h3>
                </div>
                <p className="text-xs text-[#57534E] mt-0.5 tabular-nums">
                  ₹{item.price} · {item.prepMinutes} mins prep · {item.category}
                </p>
                <div className="flex items-center gap-3 mt-2.5">
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.available}
                      onChange={(e) =>
                        onUpdateMenuItem({ ...item, available: e.target.checked })
                      }
                      className="accent-[#15803D]"
                    />
                    <span className={item.available ? 'text-[#15803D]' : 'text-[#B91C1C]'}>
                      {item.available ? 'Available' : 'Unavailable'}
                    </span>
                  </label>
                  <button
                    onClick={() => {
                      setEditingId(item.id);
                      setEditDraft({ ...item });
                    }}
                    className="text-xs text-[#57534E] hover:text-[#1C1917] inline-flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => onDeleteMenuItem(item.id)}
                    className="text-xs text-[#57534E] hover:text-[#B91C1C] inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
