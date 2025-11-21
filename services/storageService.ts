
import { Layer } from "../types";

export const saveProject = (name: string, layers: Layer[]) => {
    const project = {
        version: 1,
        name,
        layers,
        date: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(project)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.replace(/\s+/g, '_')}_fateviz.json`;
    a.click();
    URL.revokeObjectURL(url);
};

export const loadProject = (file: File): Promise<Layer[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const project = JSON.parse(e.target?.result as string);
                if (project.layers && Array.isArray(project.layers)) {
                    resolve(project.layers);
                } else {
                    reject(new Error("Invalid project file"));
                }
            } catch (err) {
                reject(err);
            }
        };
        reader.readAsText(file);
    });
};
