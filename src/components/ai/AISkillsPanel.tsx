import { AISkill } from '../../types/dressing';
import { UiGlyph } from '../ui/UiGlyph';

interface AISkillsPanelProps {
  skills: AISkill[];
  onToggleSkill: (skillId: string) => void;
}

export function AISkillsPanel(props: AISkillsPanelProps) {
  const { skills, onToggleSkill } = props;

  return (
    <div className="ai-drawer-body">
      <p className="caption">
        Personnalisez les critères pris en compte par votre styliste dans ses recommandations.
      </p>

      {skills.map(function (skill) {
        return (
          <div key={skill.id} className="card stack-sm">
            <div className="row-between">
              <div className="stack-xs">
                <span className="badge">{skill.category}</span>
                <h3 className="h3">{skill.name}</h3>
              </div>

              <button
                type="button"
                className={`btn btn-sm ${skill.enabled ? 'btn-primary' : 'btn-secondary'}`}
                onClick={function () {
                  onToggleSkill(skill.id);
                }}
              >
                {skill.enabled ? (
                  <>
                    <UiGlyph name="check" size={13} /> Actif
                  </>
                ) : (
                  'Inactif'
                )}
              </button>
            </div>

            <p className="caption">{skill.description}</p>

            <ul className="ai-directives-list">
              {skill.directives.map(function (directive, index) {
                return <li key={index}>{directive}</li>;
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

