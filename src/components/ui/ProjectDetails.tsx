import { useCallback, useMemo, useState } from 'react';
import {
  localizeProject,
  projectLabelDefinitions,
  type Project,
} from '../../data/programmingProjects';
import ProjectModal from './projectModal/ProjectModal';
import { useLanguage } from '../../i18n/language';
import styles from '../../pages/programming/page.module.css';

interface Props {
  projects: Project[];
}

export default function ProjectDetails({ projects }: Props) {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [filter, setFilter] = useState('all');

  const availableTags = useMemo(() => [...new Set(projects.flatMap((p) => p.tags))], [projects]);

  const visibleProjects =
    filter === 'all' ? projects : projects.filter((p) => p.tags.includes(filter));

  const closeModal = useCallback(() => setActiveProject(null), []);
  const { language, t } = useLanguage();

  return (
    <>
      {/* tech filters */}
      <div className={styles.tagFilters} role="group" aria-label={t.projects.filterLabel}>
        {['all', ...availableTags].map((tag) => (
          <button
            key={tag}
            type="button"
            className={styles.tagFilter}
            aria-pressed={filter === tag}
            onClick={() => setFilter(tag)}
          >
            {tag === 'all' ? t.projects.all : tag}
          </button>
        ))}
      </div>

      {/* Project list */}
      <div className={styles.projectList}>
        {visibleProjects.map((project) => (
          <a
            key={project.slug}
            className={styles.project}
            href={`#${project.slug}`}
            onClick={(event) => {
              event.preventDefault(); // stops the redirect, opens the modal instead
              setActiveProject(project);
            }}
          >
            <span className={styles.projectNumber}>
              {String(projects.indexOf(project) + 1).padStart(2, '0')}
            </span>

            <div className={styles.projectName}>
              <h2>{localizeProject(project, language).title}</h2>
              <div className={styles.labels}>
                {project.labels.map((label) => {
                  const def = projectLabelDefinitions[label];
                  return (
                    <span key={label} className={`${styles.status} ${styles[def.tone]}`}>
                      {t.projects.labels[label]}
                    </span>
                  );
                })}
              </div>
            </div>

            <p className={styles.projectDescription}>
              {localizeProject(project, language).description}
            </p>

            <div className={styles.tags}>
              {project.tags.slice(0, 3).map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>

            <div className={styles.projectMeta}>
              <span>{project.year}</span>
              <span className={styles.projectArrow} aria-hidden="true">
                ↗
              </span>
            </div>
          </a>
        ))}
      </div>

      {activeProject && <ProjectModal project={activeProject} onClose={closeModal} />}
    </>
  );
}
