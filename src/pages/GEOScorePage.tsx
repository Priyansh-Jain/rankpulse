import { useEffect, useState } from 'react';
import { Header } from '../components/layout/Header';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { SEOHead } from '../components/seo/SEOHead';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { formatDateTime } from '../lib/utils';
import {
  Globe,
  Search,
  Loader2,
  CheckCircle,
  AlertTriangle,
  XCircle,
  History,
} from 'lucide-react';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface GeoScore {
  id: string;
  user_id: string;
  url: string;
  overall_score: number;
  entity_density: number;
  structured_data_score: number;
  content_modularity: number;
  faq_score: number;
  checked_at: string;
}

const SCORE_LABELS: Record<string, string> = {
  entity_density: 'Entity Density',
  structured_data_score: 'Structured Data',
  content_modularity: 'Content Modularity',
  faq_score: 'FAQ Coverage',
};

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-rank-up';
  if (score >= 50) return 'text-amber-400';
  return 'text-rank-down';
}

function getScoreBg(score: number): string {
  if (score >= 80) return 'bg-rank-up/10';
  if (score >= 50) return 'bg-amber-400/10';
  return 'bg-rank-down/10';
}

function getScoreIcon(score: number) {
  if (score >= 80) return CheckCircle;
  if (score >= 50) return AlertTriangle;
  return XCircle;
}

function generateRecommendations(score: GeoScore): string[] {
  const recs: string[] = [];
  if (score.entity_density < 60) recs.push('Increase entity density by adding more named entities, brands, and specific terms relevant to your content.');
  if (score.structured_data_score < 60) recs.push('Add or improve structured data (Schema.org markup) to help AI models understand your content structure.');
  if (score.content_modularity < 60) recs.push('Break content into clear, modular sections with descriptive headings for better AI parsing.');
  if (score.faq_score < 60) recs.push('Add an FAQ section with clear question-answer pairs to improve AI snippet extraction.');
  if (score.overall_score >= 80) recs.push('Your page is well-optimized for generative engines. Continue monitoring for changes.');
  if (score.entity_density >= 60 && score.entity_density < 80) recs.push('Consider adding more specific entities and proper nouns to boost entity density.');
  if (score.structured_data_score >= 60 && score.structured_data_score < 80) recs.push('Expand your structured data with additional schema types (HowTo, FAQ, Article).');
  if (recs.length === 0) recs.push('Analyze your content regularly to maintain high GEO scores.');
  return recs;
}

export function GEOScorePage() {
  const { user } = useAuth();
  const [scores, setScores] = useState<GeoScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [selectedScore, setSelectedScore] = useState<GeoScore | null>(null);

  useEffect(() => {
    if (user) loadScores();
  }, [user]);

  async function loadScores() {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('geo_scores')
        .select('*')
        .eq('user_id', user.id)
        .order('checked_at', { ascending: false })
        .limit(50);

      if (error) console.error('Error loading GEO scores:', error);
      const items = data || [];
      setScores(items);
      if (items.length > 0 && !selectedScore) {
        setSelectedScore(items[0]);
      }
    } catch (err) {
      console.error('Error loading GEO scores:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyze() {
    if (!user || !urlInput.trim()) return;
    setAnalyzing(true);
    try {
      // Simulate GEO analysis with randomized scores
      const newScore = {
        user_id: user.id,
        url: urlInput.trim(),
        overall_score: Math.floor(Math.random() * 40) + 50,
        entity_density: Math.floor(Math.random() * 50) + 40,
        structured_data_score: Math.floor(Math.random() * 50) + 30,
        content_modularity: Math.floor(Math.random() * 40) + 45,
        faq_score: Math.floor(Math.random() * 60) + 20,
        checked_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('geo_scores')
        .insert(newScore)
        .select()
        .single();

      if (error) {
        console.error('Error saving GEO score:', error);
        return;
      }

      if (data) {
        setScores((prev) => [data, ...prev]);
        setSelectedScore(data);
        setUrlInput('');
      }
    } catch (err) {
      console.error('Error analyzing URL:', err);
    } finally {
      setAnalyzing(false);
    }
  }

  const radarData = selectedScore
    ? [
        { metric: 'Entity Density', score: selectedScore.entity_density, fullMark: 100 },
        { metric: 'Structured Data', score: selectedScore.structured_data_score, fullMark: 100 },
        { metric: 'Modularity', score: selectedScore.content_modularity, fullMark: 100 },
        { metric: 'FAQ Score', score: selectedScore.faq_score, fullMark: 100 },
      ]
    : [];

  return (
    <div>
      <SEOHead title="GEO Score" description="Generative Engine Optimization scoring for your pages" noindex={true} />
      <Header
        title="GEO Score"
        subtitle="Generative Engine Optimization analysis"
      />

      <div className="p-8 space-y-6">
        {/* URL Input */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-accent" />
            <h3 className="text-h3 text-text-primary">Analyze a URL</h3>
          </div>
          <div className="flex gap-3">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/page"
              onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
              className="flex-1 px-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
            <Button
              variant="primary"
              onClick={handleAnalyze}
              loading={analyzing}
              disabled={!urlInput.trim()}
              icon={<Search className="w-4 h-4" />}
            >
              Analyze
            </Button>
          </div>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-accent" />
          </div>
        ) : selectedScore ? (
          <>
            {/* Score Display */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Overall Score + Radar */}
              <Card>
                <div className="text-center mb-6">
                  <p className="text-text-muted text-sm mb-2">Overall GEO Score</p>
                  <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${getScoreBg(selectedScore.overall_score)}`}>
                    <span className={`text-3xl font-bold ${getScoreColor(selectedScore.overall_score)}`}>
                      {selectedScore.overall_score}
                    </span>
                  </div>
                  <p className="text-text-muted text-xs mt-2 truncate max-w-sm mx-auto">{selectedScore.url}</p>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#1F242C" />
                      <PolarAngleAxis
                        dataKey="metric"
                        tick={{ fontSize: 11, fill: '#A1A1AA' }}
                      />
                      <PolarRadiusAxis
                        angle={90}
                        domain={[0, 100]}
                        tick={{ fontSize: 10, fill: '#71717A' }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#161A20',
                          border: '1px solid #1F242C',
                          borderRadius: '8px',
                        }}
                        labelStyle={{ color: '#A1A1AA' }}
                      />
                      <Radar
                        name="Score"
                        dataKey="score"
                        stroke="#4F7CFF"
                        fill="#4F7CFF"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Score Breakdown + Recommendations */}
              <div className="space-y-6">
                <Card>
                  <h3 className="text-h3 text-text-primary mb-4">Score Breakdown</h3>
                  <div className="space-y-4">
                    {Object.entries(SCORE_LABELS).map(([key, label]) => {
                      const value = selectedScore[key as keyof GeoScore] as number;
                      const Icon = getScoreIcon(value);
                      return (
                        <div key={key} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Icon className={`w-4 h-4 ${getScoreColor(value)}`} />
                            <span className="text-sm text-text-secondary">{label}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-32 h-2 bg-background-tertiary rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  value >= 80 ? 'bg-rank-up' : value >= 50 ? 'bg-amber-400' : 'bg-rank-down'
                                }`}
                                style={{ width: `${value}%` }}
                              />
                            </div>
                            <span className={`text-sm font-medium w-8 text-right ${getScoreColor(value)}`}>
                              {value}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>

                <Card>
                  <h3 className="text-h3 text-text-primary mb-4">Recommendations</h3>
                  <ul className="space-y-3">
                    {generateRecommendations(selectedScore).map((rec, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-accent-soft flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-medium text-accent">{i + 1}</span>
                        </div>
                        <p className="text-sm text-text-secondary">{rec}</p>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </div>
          </>
        ) : (
          <Card>
            <EmptyState
              icon={Globe}
              title="No GEO analyses yet"
              description="Enter a URL above to analyze its Generative Engine Optimization score."
            />
          </Card>
        )}

        {/* History Table */}
        {scores.length > 1 && (
          <Card padding="none">
            <div className="px-6 py-4 border-b border-border-subtle flex items-center gap-2">
              <History className="w-4 h-4 text-text-muted" />
              <h3 className="text-h3 text-text-primary">Audit History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-subtle bg-background-tertiary">
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">URL</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Overall</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Entity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Struct. Data</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Modularity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">FAQ</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {scores.map((score) => (
                    <tr
                      key={score.id}
                      onClick={() => setSelectedScore(score)}
                      className={`hover:bg-background-tertiary transition-colors cursor-pointer ${
                        selectedScore?.id === score.id ? 'bg-accent/5 border-l-2 border-l-accent' : ''
                      }`}
                    >
                      <td className="px-6 py-4 text-sm text-text-primary max-w-xs truncate">{score.url}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`font-medium ${getScoreColor(score.overall_score)}`}>{score.overall_score}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary">{score.entity_density}</td>
                      <td className="px-6 py-4 text-sm text-text-secondary">{score.structured_data_score}</td>
                      <td className="px-6 py-4 text-sm text-text-secondary">{score.content_modularity}</td>
                      <td className="px-6 py-4 text-sm text-text-secondary">{score.faq_score}</td>
                      <td className="px-6 py-4 text-sm text-text-muted">{formatDateTime(score.checked_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
