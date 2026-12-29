import { about } from "./home/about.block";
import { cCourse } from "./home/c-course.block";
import { future } from "./home/future.block";
import { hero } from "./home/hero.block";
import { making } from "./home/making.block";
import { more } from "./home/more.block";
import { skills } from "./home/skills.block";
import { reportBlocks } from "./report/report.block";
import { workBlocks } from "./work/work.block";

/** 後台「編輯網站」列出的所有區塊，順序就是畫面上的順序 */
export const blocks = [hero, about, making, skills, more, cCourse, future, ...workBlocks, ...reportBlocks];
