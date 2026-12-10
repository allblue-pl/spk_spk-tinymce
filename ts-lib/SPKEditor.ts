import { ts0Assert } from "@allblue/ts0";
/* @ab-ignore */
import { Editor, type TinyMCE } from 'tinymce';

declare const tinymce: TinyMCE;

export default class SPKEditor {
    #active: boolean;
    #content: string;
    #editor: Editor|null;
    #htmlElement: HTMLElement;
    #plugins: Array<string>;
    #pkgUri: string;
    #toolbar: string;

    get editor(): Editor {
        ts0Assert(this.#editor !== null, "Editor not active.");
        return this.#editor;
    }


    constructor(node: any, plugins: Array<string>|null = null,
            toolbar: string|null, pkgUri: string = "/node_modules/spk-tinymce") {
        this.#active = false;
        this.#pkgUri = pkgUri;
        
        this.#plugins = plugins === null ? 
                [ 'code', 'link', 'image', 'lists', 'preview', 'table', ] :
                plugins;
        this.#toolbar = toolbar === null ? 
                "undo redo | styleselect | bold italic" +
                " | alignleft aligncenter alignright alignjustify" +
                " | forecolor | bullist numlist outdent indent | link image" +
                " | table | code" :
                toolbar;

        console.log(plugins, toolbar);

        this.#editor = null;
        this.#content = '';
        this.#htmlElement = node.htmlElement;
        node.addListener_OnDisplay((displayed: boolean) => {
            if (displayed) {
                this.activate();
                this.editor.setContent(this.#content);
            } else {
                if (this.#editor !== null)
                    this.#content = this.#editor.getContent();
                this.deactivate();
            }
        });
    }

    addPlugins(plugins: Array<string>): void {
        for (let plugin of plugins)
            this.#plugins.push(plugin);
    }

    activate(): void {
        this.deactivate();

        let baseUri = `${this.#pkgUri}/../tinymce/`;
        
        // let pluginUrls = [];
        // for (let plugin of this.#plugins)
        //     pluginUrls.push(`${baseUri}plugins/${plugin}`);

        tinymce.init({
            license_key: 'gpl',
            promotion: false,
            branding: false,
            help_accessibility: false,

            base_url: baseUri,
            relative_urls : false,
            remove_script_host : true,
            document_base_url: baseUri,
            convert_urls: false,

            target: this.#htmlElement,
            theme: `silver`,
            skin: `oxide`,
            mobile: { theme: `mobile` },
            plugins: this.#plugins,
            toolbar: this.#toolbar,
            body_class: 'spk-tinymce-editor',
            content_css: `${this.#pkgUri}/css/styles.css`,
            paste_as_text: true,

            /* Html Strip */
            extended_valid_elements: 'span[*],iframe[src|width|height|frameborder|allowfullscreen]',
            verify_html: true,
        });
        this.#editor = tinymce.get(this.#htmlElement.id);
    }

    deactivate(): void {
        this.#editor = null;
        let editor = tinymce.get(this.#htmlElement.id);
        if (editor !== null) 
            editor.remove();
    }

    getHtml(): string {
        if (this.#editor === null)
            return this.#content;

        return this.#editor.getContent();
    }

    insertHtml_AtCursor(html: string): void {
        let editor = tinymce.activeEditor;
        if (editor !== null) {
            editor.execCommand('mceInsertContent', false, html + 
                    '<p>&nbsp;</p>');
        }
    }

    setHtml(html: string): void {
        if (this.#editor === null)
            this.#content = html;
        else
            this.#editor.setContent(html);
    }

    setPlugins(plugins: Array<string>): void {
        this.#plugins = plugins;
    }

}