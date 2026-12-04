import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  PlusCircle,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import type {
  AppPage,
  DietaryType,
  Donation,
  DonationCreatePayload,
  Donor,
} from '../types';
import { DietaryBadge, StatusBadge, formatShortTime } from '../components/StatusBadge';

interface DonorSectionProps {
  donors: Donor[];
  donations: Donation[];
  onCreateDonation: (payload: DonationCreatePayload) => Promise<Donation>;
  onNavigate: (page: AppPage, trackDonationId?: number) => void;
}

const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Packed Meal Boxes',
  'Bakery & Snacks',
  'Fruits & Produce',
  'Dry Rations',
];

const QUANTITY_UNITS = ['meals', 'kg', 'packets', 'trays'];

export const DonorSection: React.FC<DonorSectionProps> = ({
  donors,
  donations,
  onCreateDonation,
  onNavigate,
}) => {
  const [foodName, setFoodName] = useState('');
  const [foodCategory, setFoodCategory] = useState('Cooked Meals');
  const [quantity, setQuantity] = useState('60');
  const [quantityUnit, setQuantityUnit] = useState('meals');
  const [dietaryType, setDietaryType] = useState<DietaryType>('Vegetarian');
  const [donorName, setDonorName] = useState('Lords College Cafeteria');
  const [pickupLocation, setPickupLocation] = useState(
    'Lords College Campus, Himayatnagar, Hyderabad'
  );
  const [preparationTime, setPreparationTime] = useState('01:00 PM, Today');
  const [pickupDeadline, setPickupDeadline] = useState('05:30 PM, Today');
  const [contactInfo, setContactInfo] = useState('+91 98490 11223');
  const [description, setDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdDonation, setCreatedDonation] = useState<Donation | null>(null);

  const handleSelectPresetDonor = (donorIdStr: string) => {
    const found = donors.find((d) => String(d.id) === donorIdStr);
    if (found) {
      setDonorName(found.name);
      setPickupLocation(found.location);
      setContactInfo(found.contact);
    }
  };

  const handleQuickFillDemo = () => {
    setFoodName('Paneer Pulao and Raita');
    setFoodCategory('Cooked Meals');
    setQuantity('75');
    setQuantityUnit('meals');
    setDietaryType('Vegetarian');
    setDonorName('Lords College Cafeteria');
    setPickupLocation('Lords College Campus, Himayatnagar, Hyderabad');
    setPreparationTime('01:30 PM, Today');
    setPickupDeadline('06:00 PM, Today');
    setContactInfo('+91 98490 11223 (Cafeteria Supervisor)');
    setDescription(
      'Freshly cooked afternoon surplus veg paneer pulao packed cleanly in thermal food trays.'
    );
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedDonation(null);

    const qtyNum = Number(quantity);
    if (!foodName.trim() || foodName.trim().length < 2) {
      setError('Please enter a valid food name (at least 2 characters).');
      return;
    }
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setError('Quantity must be a positive number.');
      return;
    }
    if (!donorName.trim() || !pickupLocation.trim() || !contactInfo.trim()) {
      setError('Donor name, pickup location, and contact information are required.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateDonation({
        food_name: foodName.trim(),
        food_category: foodCategory,
        quantity: qtyNum,
        quantity_unit: quantityUnit,
        dietary_type: dietaryType,
        donor_name: donorName.trim(),
        pickup_location: pickupLocation.trim(),
        preparation_time: preparationTime.trim(),
        pickup_deadline: pickupDeadline.trim(),
        contact_info: contactInfo.trim(),
        description: description.trim(),
      });
      setCreatedDonation(created);
      setFoodName('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit donation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Food Donor Portal</h2>
          <p className="text-sm text-slate-600">
            Post surplus food in seconds so nearby NGOs and shelters can claim and distribute it.
          </p>
        </div>
        <button
          type="button"
          onClick={handleQuickFillDemo}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
        >
          <Sparkles className="h-4 w-4 text-emerald-600" />
          Auto-Fill Sample Surplus Item
        </button>
      </div>

      {/* Success Banner */}
      {createdDonation && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-emerald-950">
                  Donation Posted Successfully! ID: {createdDonation.donation_code}
                </h3>
                <p className="mt-0.5 text-sm text-emerald-800">
                  <strong>{createdDonation.food_name}</strong> ({createdDonation.quantity}{' '}
                  {createdDonation.quantity_unit}) is now live and visible to nearby NGOs.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('ngo')}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Open NGO View →
              </button>
              <button
                type="button"
                onClick={() => onNavigate('tracking', createdDonation.id)}
                className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                Track Donation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Donation Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-5"
      >
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Create New Food Donation</h3>
              <p className="text-xs text-slate-500">All fields are saved directly to the database</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="preset-donor" className="text-xs font-semibold text-slate-600">
              Quick Donor Profile:
            </label>
            <select
              id="preset-donor"
              onChange={(e) => handleSelectPresetDonor(e.target.value)}
              defaultValue=""
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="" disabled>
                Choose registered donor...
              </option>
              {donors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.organization_type})
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="food-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Food Name *
            </label>
            <input
              id="food-name"
              type="text"
              required
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder="e.g., Vegetable Biryani"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="food-category"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Food Category *
            </label>
            <select
              id="food-category"
              value={foodCategory}
              onChange={(e) => setFoodCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="dietary-type"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Vegetarian or Non-Vegetarian *
            </label>
            <select
              id="dietary-type"
              value={dietaryType}
              onChange={(e) => setDietaryType(e.target.value as DietaryType)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
              <option value="Mixed">Mixed (Veg &amp; Non-Veg)</option>
            </select>
          </div>

          <div>
            <label htmlFor="quantity" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Quantity *
            </label>
            <input
              id="quantity"
              type="number"
              min="1"
              step="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g., 50"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="quantity-unit"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Quantity Unit *
            </label>
            <select
              id="quantity-unit"
              value={quantityUnit}
              onChange={(e) => setQuantityUnit(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {QUANTITY_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="donor-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Donor Name *
            </label>
            <input
              id="donor-name"
              type="text"
              required
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="e.g., Lords College Cafeteria"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="pickup-location"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Pickup Location *
            </label>
            <input
              id="pickup-location"
              type="text"
              required
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="Full address in Hyderabad"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="contact-info" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Contact Information *
            </label>
            <input
              id="contact-info"
              type="text"
              required
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="Phone number & contact person"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="prep-time" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Food Preparation Time *
            </label>
            <input
              id="prep-time"
              type="text"
              required
              value={preparationTime}
              onChange={(e) => setPreparationTime(e.target.value)}
              placeholder="e.g., 12:30 PM, Today"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="pickup-deadline"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Safe Pickup Deadline *
            </label>
            <input
              id="pickup-deadline"
              type="text"
              required
              value={pickupDeadline}
              onChange={(e) => setPickupDeadline(e.target.value)}
              placeholder="e.g., 05:00 PM, Today"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="description" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Short Description
            </label>
            <textarea
              id="description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Packaging details, allergens, or special pickup instructions..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            {submitting ? 'Submitting Donation...' : 'Submit Donation'}
          </button>
        </div>
      </form>

      {/* Donation History */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">Donation History</h3>
          <p className="text-xs text-slate-500">
            All surplus donations submitted across donors ({donations.length} total)
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {donations.map((d) => (
            <div
              key={d.id}
              className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {d.donation_code}
                  </span>
                  <span className="text-sm font-bold text-slate-900">{d.food_name}</span>
                  <DietaryBadge type={d.dietary_type} />
                  <StatusBadge status={d.status} />
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">
                    {d.quantity} {d.quantity_unit} • {d.food_category}
                  </span>
                  <span>By {d.donor_name}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {d.pickup_location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {d.contact_info}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Prepared: {d.preparation_time} | Safe until: {d.pickup_deadline}
                  </span>
                  <span>Posted: {formatShortTime(d.created_at)}</span>
                  {d.ngo_name && (
                    <span className="font-medium text-sky-700">Claimed by: {d.ngo_name}</span>
                  )}
                  {d.volunteer_name && (
                    <span className="font-medium text-amber-700">
                      Volunteer: {d.volunteer_name}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('tracking', d.id)}
                className="self-start lg:self-center rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition-colors"
              >
                View Timeline
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
