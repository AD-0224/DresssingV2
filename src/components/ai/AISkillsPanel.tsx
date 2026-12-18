import { CheckCircle2 } from 'lucide-react';
import { AISkill } from '../../types/dressing';

interface AISkillsPanelProps {
  skills: AISkill[];
  onToggleSkill: (skillId: string) => void;
}

export function AISkillsPanel(props: AISkillsPanelProps) {
  const { skills, onToggleSkill } = props;

  return (
    <div className="ai-drawer-body">
      <p className="caption">
        Les Skills sont les directives métier injectées dans le prompt système de l’Agent IA. Activez ou désactivez chaque skill selon vos besoins.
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
                    <CheckCircle2 size={14} /> Actif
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

