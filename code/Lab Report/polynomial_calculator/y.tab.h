
/* A Bison parser, made by GNU Bison 2.4.1.  */

/* Skeleton interface for Bison's Yacc-like parsers in C
   
      Copyright (C) 1984, 1989, 1990, 2000, 2001, 2002, 2003, 2004, 2005, 2006
   Free Software Foundation, Inc.
   
   This program is free software: you can redistribute it and/or modify
   it under the terms of the GNU General Public License as published by
   the Free Software Foundation, either version 3 of the License, or
   (at your option) any later version.
   
   This program is distributed in the hope that it will be useful,
   but WITHOUT ANY WARRANTY; without even the implied warranty of
   MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
   GNU General Public License for more details.
   
   You should have received a copy of the GNU General Public License
   along with this program.  If not, see <http://www.gnu.org/licenses/>.  */

/* As a special exception, you may create a larger work that contains
   part or all of the Bison parser skeleton and distribute that work
   under terms of your choice, so long as that work isn't itself a
   parser generator using the skeleton or a modified version thereof
   as a parser skeleton.  Alternatively, if you modify or redistribute
   the parser skeleton itself, you may (at your option) remove this
   special exception, which will cause the skeleton and the resulting
   Bison output files to be licensed under the GNU General Public
   License without this special exception.
   
   This special exception was added by the Free Software Foundation in
   version 2.2 of Bison.  */

/* "%code requires" blocks.  */

/* Line 1676 of yacc.c  */
#line 17 "yacc.y"

    #define POLY_TERM 100
    #define VAR_MAX 50
    typedef struct polynom
    {
        float coefs_[POLY_TERM];
        char var_name_;
    }Polynom;
    Polynom convertDegreePolynom(Polynom pol, int num);
    Polynom mulPolynoms(Polynom first, Polynom second);
    Polynom divPolynoms(Polynom first, Polynom second);
    Polynom addPolynoms(Polynom first, Polynom second);
    Polynom subPolynoms(Polynom first, Polynom second);
    Polynom invPolynom(Polynom pol);
    Polynom createPolynomConstant(float num);
    Polynom createPolynomial(char c);
    void savePolynom(Polynom pol);
    void saveOutput(Polynom pol);
    Polynom integratePolynom(Polynom pol);
    Polynom diffPolynomial(Polynom pol);
    float evaluatePolynomial(Polynom pol, float x);
    Polynom findRoot(Polynom pol, Polynom l, Polynom u);



/* Line 1676 of yacc.c  */
#line 66 "y.tab.h"

/* Tokens.  */
#ifndef YYTOKENTYPE
# define YYTOKENTYPE
   /* Put the tokens into the symbol table, so that GDB and other debuggers
      know about them.  */
   enum yytokentype {
     polynomial = 258,
     number = 259,
     end = 260,
     diff = 261,
     integrate = 262,
     floatnum = 263,
     root = 264,
     UMINUS = 265
   };
#endif
/* Tokens.  */
#define polynomial 258
#define number 259
#define end 260
#define diff 261
#define integrate 262
#define floatnum 263
#define root 264
#define UMINUS 265




#if ! defined YYSTYPE && ! defined YYSTYPE_IS_DECLARED
typedef union YYSTYPE
{

/* Line 1676 of yacc.c  */
#line 42 "yacc.y"

    Polynom pol;
    int num;
    float f;
    char c;



/* Line 1676 of yacc.c  */
#line 112 "y.tab.h"
} YYSTYPE;
# define YYSTYPE_IS_TRIVIAL 1
# define yystype YYSTYPE /* obsolescent; will be withdrawn */
# define YYSTYPE_IS_DECLARED 1
#endif

extern YYSTYPE yylval;

#if ! defined YYLTYPE && ! defined YYLTYPE_IS_DECLARED
typedef struct YYLTYPE
{
  int first_line;
  int first_column;
  int last_line;
  int last_column;
} YYLTYPE;
# define yyltype YYLTYPE /* obsolescent; will be withdrawn */
# define YYLTYPE_IS_DECLARED 1
# define YYLTYPE_IS_TRIVIAL 1
#endif

extern YYLTYPE yylloc;

