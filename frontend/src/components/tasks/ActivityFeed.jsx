import Avatar from '../ui/Avatar';
import { timeAgo } from '../../utils/formatDate';

const ActivityFeed = ({ activity = [] }) => {
  if (!activity.length) return null;

  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-700 mb-3">Activity</h4>
      <div className="space-y-3">
        {[...activity].reverse().map((entry) => (
          <div key={entry._id} className="flex items-start gap-3">
            <Avatar user={entry.performedBy} size="sm" className="mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700">
                <span className="font-medium">{entry.performedBy?.name}</span>
                {' '}{entry.action}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{timeAgo(entry.timestamp)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivityFeed;
