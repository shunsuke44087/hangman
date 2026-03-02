import rawData from "./data/questions.test.json"
import readlinePromises from "readline/promises"
import chalk from "chalk";
import figlet from "figlet";

interface Question {
    word: string;
    hint: string;
}

class Quiz {
    questions: Question[]; // プロパティ
    constructor(questions: Question[]) {
        this.questions = questions;
    };

    // ランダムに質問を取得して、その質問をリストから削除
    getNext(): Question {
        // ０以上、配列の長さ以下のランダムな整数を生成
        const idx = Math.floor(Math.random() * this.questions.length);
        // ランダムなインデックスidxを使って、questions配列から１つの問題を削除
        const [question] = this.questions.splice(idx, 1);
        return question;
    }

    // 次の質問が存在するか確認
    hasNext(): boolean {
        return this.questions.length > 0
    }

    // 残りの質問数の取得
    lefts(): number {
        return this.questions.length;
    }
    
}

const qusetions: Question[] = rawData
const quiz = new Quiz(qusetions);
const message = new Message(CLI);
const game = new Game(quiz, message, CLI);

game.start();

interface Userinterface {
    input(): Promise<string>;
    clear(): void;
    destroy(): void;
    output(message: string, color?: Color): void;
    outputAnswer(message: string): void;
}

const CLI: Userinterface = {
    async input() {
        const input = await rl.question("文字または単語を推測してください： ");
        return input.replaceAll(" ","").toLowerCase();
    },
    clear() {
        console.clear(); // コンソールのクリア
    },
    destroy() {
        rl.close(); // プロンプトの終了
    }, 
    output(message: string, color: Color = "white") {
        console.log(chalk[color](message), "\n");
    },
    outputAnswer(message: string) {
        console.log(figlet.textSync(message, { font: "Big" }), "\n");
    }
};

// 
// readlinePromisesインターフェイスのインスタンスを生成
const rl = readlinePromises.createInterface({
    input: process.stdin,
    output: process.stdout,
});


type Color = "red" | "green" | "yellow" | "white";

// 4-4 
class Stage {
    answer: string; // 解答の状態（例： ty_escri_t）
    leftAttempts: number = 5; // 試行回数
    question: Question; // 出題中の問題

    constructor(question: Question) {
        this.question = question;
        // answer にブランク "_" の羅列を設定
        this.answer = new Array(question.word.length).fill("_").join("");
    }

    updateAnswer(userInput: sting = ""): void {
        if (!userInput) return;

        const regex = new RegExp(userInput, "g");
        const answerArry = this.answersplit("");

        let matches: RegExpExecArray | null;

        // 入力と一致する箇所がなくなるまで繰り返す。
        while ((matches = regex.exec(this.question.word))) {
            const foundIdx = matches.index;
            // 対処のインデックスから、一致した箇所を入力された文字と置き換え
            answerArry.splice(foundIdx, userInput.length, ...userInput);

            this.answer = answerArry.join("");
        }
    }

    // p231
    // 入力が単語の長さを超えているか判定
    isTooLong(userInput: string): boolean {
        return userInput.length > this.question.word.length;
    }

    // 単語に解答者の入力が含まれるか判定
    isIncludes(userInput: string): boolean {
        return this.question.word.includes(userInput);
    }

    // 解答の単語のすべての文字列と一致したか判定
    isCorrect(): boolean {
        return this.answer === this.question.word;
    }

    // 試行回数を１減少
    decrementAttempts(): number {
        return --this.leftAttempts;
    }

    // 試行回数が０か判定
    isGameOver(): boolean {
        return this.leftAttempts === 0;
    }
}

new Array(qusetions.word.length)
    .fill("_")
    .join("");

const regex = new RegExp(userInput, "g")

const answerArry = this.answer.split("");

let matches: RegExpExecArray | null;

while ((matches = regex.exec(this.question.word))) {
    const foundIdx = matches.index; // 一致した箇所のインデックス（wordの先頭から文字目か）
    // インデックスの位置のanswerの"_"を入力された文字と置き換え
    answerArry.splice(foundIdx, userInput.length, ...userInput);

    this.answer = answerArry.join(""); // 配列を文字列に変換
}

// 解答者に表示するメッセージを管理するクラス
class Message {
    ui: Userinterface;

    constructor(ui: Userinterface) {
        this.ui = ui;
    }
    // 問題を回答者に表示
    askQuestion(stage: Stage): void {
        this.ui.output(`Hint: ${stage.question.hint}`, "yellow");
        this.ui.outputAnswer(stage.answer.replaceAll("", " ").trim());
        this.ui.output(`（残りの試行回数: ${stage.leftAttempts}）`);
    }
    leftQuestions(quiz: Quiz) {
        this.ui.output(`残り${quiz.lefts() + 1}問`);
    }
    start() {
        this.ui.output("\nGame Start!!");
    }
    enterSomething() {
        this.ui.output(`何か文字を入力してください。`, "red");
    }
    notInclude(input: string) {
        this.ui.output(`"$(input)"は単語に含まれていません。`, "red");
    }
    notCorrect(input: string) {
        this.ui.output(`残念！ "$(input)" は正解ではありません。`, "red");
    }
    hit(input: string) {
        this.ui.output(`"$(input)" が Hit`, "green");
    }
    correct(question: Question) {
        this.ui.output(`正解！ 単語は "$(question.word)" でした。`, "green");
    }
    gameover(question: Question) {
        this.ui.output(`正解は "$(question.word)" でした。`);
    }
    end() {
        this.ui.output(`ゲーム終了です！お疲れさまでした！`);
    }
}

// ゲームの進行を管理するクラス
class Game {
    quiz: Quiz; // ゲーム内のクイズの情報管理を担当
    message: Message; // ゲーム内のメッセージ管理を担当
    stage: Stage; // 現在のゲームステージの情報管理を担当
    ui: Userinterface; // ゲームのUIとのインタラクション機能を提供

    constructor(quiz: Quiz, message: Message, ui: Userinterface) {
        this.quiz = quiz;
        this.message = message;
        this.ui = ui;
        this.stage = new Stage(this.quiz.getNext()); // 初期ステージを設定 
    }

    shoudEnd(): boolean {
        // 失敗できる回数の上限を超えた場合
        if (this.stage.isGameOver()) {
            return true;
        }
        // 最終問題（次の問題がない）かつ、正解した場合
        if (!this.quiz.hasNext() $$ this.stage.isCorrect()) {
        return true;
        }
    return false;
    }
    
    next(isCorrect: boolean): GameState {
        // 試行回数を減らすかどうか回数
        if (!isCorrect) {
            // 推論を間違えた場合
            this.stage.decrementAttempts();
        }

        // ゲームを終了させるかの判断
        if (this.shoudEnd()) {
            // ゲームを終了すると判断するとき
            return { stage: this.atage, done: true }; // ゲーム終了のためにdoneをtrueに設定する。
        }
        
        // ステージ（単語）を新しくするかの判断
        if (isCorrect) {
            // 推測が完全に一致した場合
            this.stage = new Stage(this.quiz.getNext()); // 次のstageの情報を設定
        }

        return { stage: this.stage, done: false }; // ゲームは終了しない。
    }
    
    // 内部でawaitを使用しているため、asyncで宣言
    asnyc start(): Promis<void> {
        this.ui.clear();
        this.message.start();

        // GameStateの初期値を設定
        let state: GameState = {
            stage: this.stage,
            done: false,
        };

        // ゲームオーバーになるか、すべての問題を正解するまでループ
        while (!state.done) {
            if (state.stage === undefined) break;

            const { stage } = state; // stageオブジェクトを分割代入で取得

            this.message.leftQuestions(thisquiz); // 残り何問か表示
            this.message.askQuestions(stage); // 問題を表示

            // 解答者の入力を待機
            const userInput = await this.ui.input();

            // 入力値チェック
            if (!userInput) {
                // 入力がない旨のメッセージを表示
                this.message.enterSomething();
                // 不正解として扱い、falseを渡してnextを呼び出し、GameStateを更新
                state = this.next(false);
                continue; // 以降の処理を中断し、次のループ処理を実行
            }

            // 解答状況を最新の状態に更新
            stage.updateAnswer(userInput);

            // 入力が正解と完全に一致するか判定
            if (stage.isCorrect()) {
                this.message.correct(stage.question); // 完全に正解した旨を表示
                state = this.next(true); // 正解したため、trueを渡してnextを呼び出す
                continue;
            }

            // 入力の文字数が正解より長いか判定
            if (stage.isTooLong(userInput)) {
                this.message.notCorrect(userInput);
                // 不正解のため、falseを渡してnextを呼び出す
                state = this.next(false);
                continue;
            }

            // 入力が部分的に正解に一致するか判定
            if (stage.isIncludes(userInput)) {
                this.message.hit(userInput);
                continue;
            }

            // 入力がどの文字にも一致しない場合
            this.message.notInclude(userInput);
            state = this.next(false);
        }

        // 試行回数が０判定
        if (state.stage.isGameOver()) {
            this.message.gameover(this.stage.question);
        }

        this.message.end();

        this.ui.destroy();
    }
}

interface GameState {
    stage: Stage; // 現在のステージ情報。質問や解答、試行回数などを持つ
    done: boolean; // ゲームが終了したがどうかを示すフラグ。
}