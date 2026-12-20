import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../../services/api';
import CampaignCard from '../../CampaignCard/CampaignCard';
import './explore.css';

const SPECIES_FILTERS = [
  { label: 'All Pets', value: '' },
  { label: 'Dogs', value: 'dog' },
  { label: 'Cats', value: 'cat' },
  { label: 'Rabbits', value: 'rabbit' },
  { label: 'Birds', value: 'bird' },
  { label: 'Other', value: 'other' },
];

export default function Explore() {
  const [campaigns, setCampaigns] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [species, setSpecies] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const loadCampaigns = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.set('search', debouncedSearch);
        if (species) params.set('species', species);
        if (sortBy) params.set('sort', sortBy);

        const res = await api.get(`/campaigns?${params.toString()}`);
        setCampaigns(res.data || res.campaigns || []);
      } catch (err) {
        console.error('Error fetching campaigns:', err);
      } finally {
        setLoading(false);
      }
    };
    loadCampaigns();
  }, [debouncedSearch, species, sortBy]);

  return (
    <div className="container">
      <div className="explore-header">
        <h1>Explore Verified Campaigns</h1>
        <p className="explore-header__sub">
          Browse active veterinary fundraisers verified by the CoverMyPaw moderation team.
        </p>
      </div>

      <div className="explore-controls">
        <div className="explore-search">
          <Search size={18} className="explore-search__icon" />
          <input
            type="search"
            className="form-input explore-search__input"
            placeholder="Search by pet name, medical condition, or clinic..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="form-select explore-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort campaigns"
        >
          <option value="newest">Newest First</option>
          <option value="urgency">Most Urgent</option>
          <option value="closest">Closest to Goal</option>
        </select>
      </div>

      <div className="explore-pills" role="tablist" aria-label="Filter by pet species">
        {SPECIES_FILTERS.map((item) => (
          <button
            key={item.value || 'all'}
            type="button"
            className={`explore-pill ${species === item.value ? 'explore-pill--active' : ''}`}
            onClick={() => setSpecies(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="explore-status">Loading campaigns...</p>
      ) : campaigns.length === 0 ? (
        <div className="explore-empty">
          <p>No active campaigns matched your search criteria.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign._id} campaign={campaign} />
          ))}
        </div>
      )}
    </div>
  );
}
