const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'public', 'index.html');
let html = fs.readFileSync(filePath, 'utf8');

// Replace Skills Container
html = html.replace(/<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">[\s\S]*?<!-- Featured Projects/g,
    `<div id="skills-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    <div class="col-span-full py-8 text-center text-on-surface-variant font-bold">Loading Skills from Google Sheets...</div>
</div>
      </div>
    </section>
    <!-- Featured Projects`);

// Replace Projects Container
html = html.replace(/<div class="grid grid-cols-1 md:grid-cols-2 gap-12">[\s\S]*?<!-- CTA \/ Connect -->/g,
    `<div id="projects-container" class="grid grid-cols-1 md:grid-cols-2 gap-12">
    <div class="col-span-full py-8 text-center text-on-surface-variant font-bold">Loading Projects from Google Sheets...</div>
</div>
      </div>
    </section>
    <!-- CTA / Connect -->`);

// Inject the fetch script before </body>
const fetchScript = `
  <script>
    async function fetchPortfolioData() {
        try {
            const res = await fetch('/api/portfolio');
            const result = await res.json();
            if(!result.success) throw new Error("Failed to fetch");

            const data = result.data;
            let skillsHTML = '';
            let projectsHTML = '';

            data.forEach(item => {
                if(item.Type === 'Skill') {
                    const tags = (item.Tags || '').split(',').map(tag => \`<span class="px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-surface-container-highest text-on-surface-variant rounded-sm">\${tag.trim()}</span>\`).join('');
                    skillsHTML += \`
                    <div class="p-8 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all group border border-outline-variant/10">
                        <div class="w-12 h-12 rounded-sm bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-on-primary transition-all">
                        <span class="material-symbols-outlined">\${item.Icon || 'code'}</span>
                        </div>
                        <h3 class="text-xl font-bold mb-4">\${item.Title}</h3>
                        <div class="flex flex-wrap gap-2">\${tags}</div>
                    </div>\`;
                } else if(item.Type === 'Project') {
                    projectsHTML += \`
                    <div class="group cursor-pointer mb-8">
                        <div class="relative overflow-hidden rounded-xl bg-surface-container-high aspect-[16/10] mb-8">
                        <img alt="\${item.Title}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale hover:grayscale-0" src="\${item.ImageUrl}" />
                        <div class="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                            <span class="material-symbols-outlined text-primary text-4xl">open_in_new</span>
                        </div>
                        </div>
                        <span class="label-sm uppercase tracking-widest text-primary mb-2 block font-bold text-xs">\${item.Tags}</span>
                        <h3 class="text-3xl font-black tracking-tight mb-4 group-hover:text-primary transition-colors">\${item.Title}</h3>
                        <p class="text-on-surface-variant max-w-md">\${item.Description}</p>
                    </div>\`;
                }
            });

            if(skillsHTML) document.getElementById('skills-container').innerHTML = skillsHTML;
            else document.getElementById('skills-container').innerHTML = '<div class="col-span-full py-8 text-center text-on-surface-variant">No skills found. Add them to Portfolio Data sheet.</div>';

            if(projectsHTML) document.getElementById('projects-container').innerHTML = projectsHTML;
            else document.getElementById('projects-container').innerHTML = '<div class="col-span-full py-8 text-center text-on-surface-variant">No projects found. Add them to Portfolio Data sheet.</div>';
            
        } catch(e) {
            console.error(e);
            document.getElementById('skills-container').innerHTML = '<div class="col-span-full py-8 text-center text-error border border-error rounded-md text-sm p-4">Error loading data. Did you deploy Google Apps Script and update Portfolio Data sheet columns (Type, Title, Tags, Icon, ImageUrl, Description)?</div>';
            document.getElementById('projects-container').innerHTML = '<div class="col-span-full py-8 text-center text-error border border-error rounded-md text-sm p-4">Error loading data. Refresh the page to try again.</div>';
        }
    }

    document.addEventListener('DOMContentLoaded', fetchPortfolioData);
  </script>
</body>`;

html = html.replace('</body>', fetchScript);

fs.writeFileSync(filePath, html);
console.log('HTML modified successfully!');
